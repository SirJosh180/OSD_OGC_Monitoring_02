const { createClient } = require("@supabase/supabase-js");

let client;

function getSupabaseClient() {
  const url = process.env.SUPABASE_URL;
  const serviceKey = readServiceKey();

  if (!url || !serviceKey) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.");
  }

  if (!client) {
    client = createClient(url, serviceKey, {
      auth: { persistSession: false },
    });
  }

  return client;
}

function decodeJwtPayload(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const json = Buffer.from(padded, "base64").toString("utf8");
    return JSON.parse(json);
  } catch {
    return null;
  }
}

// Vercel values are often pasted with surrounding quotes or a trailing newline.
function readServiceKey() {
  return String(process.env.SUPABASE_SERVICE_ROLE_KEY || "")
    .trim()
    .replace(/^(['"])(.*)\1$/, "$2")
    .trim();
}

// Why the service key is unusable, without revealing the key itself; null when it is fine.
function getServiceKeyProblem() {
  const key = readServiceKey();
  if (!key) return "SUPABASE_SERVICE_ROLE_KEY is not set in this deployment.";

  // New Supabase secret keys are prefixed with sb_secret_.
  if (key.startsWith("sb_secret_")) return null;
  if (key.startsWith("sb_publishable_")) {
    return "SUPABASE_SERVICE_ROLE_KEY holds a publishable key; use the sb_secret_ key or the legacy service_role key.";
  }

  // Legacy JWT service role keys should contain role=service_role in payload.
  const payload = decodeJwtPayload(key);
  if (!payload) return "SUPABASE_SERVICE_ROLE_KEY is not a recognised Supabase key.";
  if (payload.role !== "service_role") {
    return `SUPABASE_SERVICE_ROLE_KEY holds the ${payload.role || "unknown"} key; use the service_role key.`;
  }
  return null;
}

function hasServiceRolePrivileges() {
  return getServiceKeyProblem() === null;
}

// Columns a client may set on create/update. Everything else (id, archived, status,
// organization_id, academic_year, semester, created_at) is controlled by the server.
const OFFENSE_COLUMNS = [
  "date_of_complaint",
  "name_of_student",
  "sr_code",
  "year_program",
  "sex",
  "contact_number",
  "complainant",
  "written_reply",
  "date_of_hearing",
  "offense",
  "sanction",
  "date_of_suspension",
  "date_of_post_counseling",
];
const VISIT_COLUMNS = ["date", "time_in", "time_out", "name", "sr_code", "course", "sex"];

const EDITABLE_COLUMNS = {
  minor_offenses: OFFENSE_COLUMNS,
  major_offenses: OFFENSE_COLUMNS,
  non_wearing_uniform: [...VISIT_COLUMNS, "reason"],
  gatepass: [...VISIT_COLUMNS, "reason"],
  good_moral: [...VISIT_COLUMNS, "purpose"],
  id_replacement: [...VISIT_COLUMNS, "reason"],
  leave_of_absence: [...VISIT_COLUMNS, "semester_period_covered"],
};

function pickEditableFields(table, payload) {
  const columns = EDITABLE_COLUMNS[table];
  if (!columns) {
    throw new Error(`No editable column list for table ${table}.`);
  }
  const result = {};
  for (const column of columns) {
    if (payload && Object.prototype.hasOwnProperty.call(payload, column)) {
      result[column] = payload[column];
    }
  }
  return result;
}

function toCsvValue(value) {
  let text = String(value ?? "");
  // A leading = + - @ (or tab/CR) makes spreadsheet apps run the cell as a formula.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function buildCsv(headers, rows) {
  const headerLine = headers.join(",");
  const lines = rows.map((row) => headers.map((key) => toCsvValue(row[key])).join(","));
  return [headerLine, ...lines].join("\n");
}

function getBearerToken(req) {
  const authHeader = req?.headers?.authorization || req?.headers?.Authorization || "";
  if (!authHeader || typeof authHeader !== "string") return "";
  const parts = authHeader.split(" ");
  if (parts.length === 2 && /^Bearer$/i.test(parts[0])) {
    return parts[1];
  }
  return "";
}

async function getRequestUserContext(req) {
  const supabase = getSupabaseClient();
  const token = getBearerToken(req);

  if (!token) {
    const error = new Error("Missing bearer token.");
    error.status = 401;
    throw error;
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser(token);

  if (authError || !user) {
    const authMessage = String(authError?.message || "");
    const isInvalidServerApiKey = authMessage.toLowerCase().includes("invalid api key");
    const error = new Error(
      isInvalidServerApiKey
        ? "Server configuration error: invalid SUPABASE_SERVICE_ROLE_KEY."
        : authError?.message || "Invalid auth token."
    );
    error.status = isInvalidServerApiKey ? 503 : 401;
    throw error;
  }

  const { data: account, error: accountError } = await supabase
    .from("user_accounts")
    .select("user_id, email, full_name, role, organization_id, organizations(name)")
    .eq("user_id", user.id)
    .single();

  if (accountError || !account) {
    const error = new Error("User account profile not found.");
    error.status = 403;
    throw error;
  }

  const normalizedRole = String(account.role || "").trim().toLowerCase();

  if (normalizedRole !== "admin" && !account.organization_id) {
    const error = new Error("User is not assigned to an organization.");
    error.status = 403;
    throw error;
  }

  return {
    userId: user.id,
    email: user.email,
    role: normalizedRole,
    organizationId: account.organization_id,
    organizationName: String(account.organizations?.name || "").trim(),
  };
}

function ensureRole(context, allowedRoles) {
  if (!allowedRoles.includes(context.role)) {
    const error = new Error("Insufficient permissions.");
    error.status = 403;
    throw error;
  }
}

function getErrorStatus(error) {
  return error?.status && Number.isInteger(error.status) ? error.status : 500;
}

function toSingleValue(input) {
  if (Array.isArray(input)) {
    return input[0];
  }
  return input;
}

function parseOrganizationId(value) {
  const normalized = toSingleValue(value);
  const parsed = Number(normalized);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function canAccessAllOrganizations(context) {
  if (!context) return false;
  const role = String(context.role || "").trim().toLowerCase();
  const organizationName = String(context.organizationName || "").trim().toLowerCase();
  return role === "head" && organizationName === "alangilan";
}

function getScopedOrganizationId(req, context) {
  if (!context || !context.role) return null;

  // Coordinators are always restricted to their own organization.
  if (context.role === "coordinator") {
    return context.organizationId;
  }

  // Head can read across all organizations; an explicit organization_id narrows the view
  // (used by the head organization-filter dropdown). No filter = all organizations.
  if (context.role === "head") {
    return canAccessAllOrganizations(context)
      ? parseOrganizationId(req?.query?.organization_id) || null
      : context.organizationId;
  }

  // Admin is management-only; allow optional org scope for read-only tooling endpoints.
  return parseOrganizationId(req?.query?.organization_id) || null;
}

function authorize(req, res, next) {
  return Promise.resolve(getRequestUserContext(req))
    .then((context) => {
      req.user = context;
      if (typeof next === "function") {
        return next();
      }
      return context;
    })
    .catch((error) => res.status(getErrorStatus(error)).json({ error: error.message }));
}

function applyOrganizationScope(query, organizationId) {
  if (!organizationId) return query;
  return query.eq("organization_id", organizationId);
}

function normalizeSemesterLabel(value) {
  const raw = String(value || "").trim().toLowerCase();
  if (!raw) return "";

  if (raw === "first" || raw === "1st" || raw.includes("first") || raw.includes("1st")) {
    return "First Semester";
  }
  if (raw === "second" || raw === "2nd" || raw.includes("second") || raw.includes("2nd")) {
    return "Second Semester";
  }
  if (raw === "summer" || raw.includes("summer")) {
    return "Summer Class";
  }

  return "";
}

function getSemesterCandidates(semesterValue) {
  const normalized = normalizeSemesterLabel(semesterValue);
  if (!normalized) return [];

  const variants = [normalized];
  if (normalized === "First Semester") variants.push("1st Semester");
  if (normalized === "Second Semester") variants.push("2nd Semester");
  return Array.from(new Set(variants));
}

function applyAcademicPeriodScope(query, queryParams) {
  const academicYear = String(queryParams?.academic_year || "").trim();
  const semesterCandidates = getSemesterCandidates(queryParams?.semester);
  let scopedQuery = query;

  if (academicYear) {
    scopedQuery = scopedQuery.eq("academic_year", academicYear);
  }

  if (semesterCandidates.length) {
    scopedQuery = scopedQuery.in("semester", semesterCandidates);
  }

  return scopedQuery;
}

function normalizeAcademicYear(value) {
  const text = String(value || "").trim();
  return /^\d{4}-\d{4}$/.test(text) ? text : "";
}

function getAcademicPeriodFromPayload(payload) {
  const academicYear = normalizeAcademicYear(payload?.academic_year);
  const semester = normalizeSemesterLabel(payload?.semester);
  if (!academicYear || !semester) {
    return null;
  }

  return {
    academicYear,
    semester,
  };
}

function applyActiveRecordsScope(query) {
  return query.or("archived.is.null,archived.eq.false");
}

function logApiFlow(step, details = {}) {
  console.log(`[API:${step}]`, details);
}

module.exports = {
  getSupabaseClient,
  hasServiceRolePrivileges,
  getServiceKeyProblem,
  pickEditableFields,
  buildCsv,
  getRequestUserContext,
  getScopedOrganizationId,
  applyOrganizationScope,
  applyAcademicPeriodScope,
  applyActiveRecordsScope,
  logApiFlow,
  authorize,
  normalizeAcademicYear,
  getAcademicPeriodFromPayload,
  normalizeSemesterLabel,
  getSemesterCandidates,
  canAccessAllOrganizations,
  ensureRole,
  getErrorStatus,
  getPayload(req) {
    if (!req || typeof req.body === "undefined") return {};
    if (typeof req.body === "string") {
      try {
        return JSON.parse(req.body);
      } catch {
        return {};
      }
    }
    return req.body || {};
  },
};
