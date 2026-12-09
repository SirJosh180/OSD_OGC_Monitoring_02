import { getSupabase } from "./supabaseClient.js?v=5";
import { toast, confirmDialog, setFormStatus, enhanceFormValidation } from "./ui-feedback.js?v=1";

const TABLES = {
  minor: "minor_offenses",
  major: "major_offenses",
  uniform: "non_wearing_uniform",
  gatepass: "gatepass",
  goodmoral: "good_moral",
  idreplacement: "id_replacement",
  leaveofabsence: "leave_of_absence",
};

const navButtons = document.querySelectorAll(".nav-btn");
const tabs = document.querySelectorAll(".tab");
const heroButtons = document.querySelectorAll("[data-tab]");
const tableBody = document.querySelector("#minor-table-body");
const recordForm = document.querySelector("#record-form");
const formStatus = document.querySelector("#form-status");
const exportButton = document.querySelector("#export-pdf");
const majorTableBody = document.querySelector("#major-table-body");
const majorForm = document.querySelector("#major-form");
const majorStatus = document.querySelector("#major-status");
const exportMajorButton = document.querySelector("#export-major-pdf");
const uniformTableBody = document.querySelector("#uniform-table-body");
const uniformForm = document.querySelector("#uniform-form");
const uniformStatus = document.querySelector("#uniform-status");
const exportUniformButton = document.querySelector("#export-uniform-pdf");
const gatepassTableBody = document.querySelector("#gatepass-table-body");
const gatepassForm = document.querySelector("#gatepass-form");
const gatepassStatus = document.querySelector("#gatepass-status");
const exportGatepassButton = document.querySelector("#export-gatepass-pdf");
const goodmoralTableBody = document.querySelector("#goodmoral-table-body");
const goodmoralForm = document.querySelector("#goodmoral-form");
const goodmoralStatus = document.querySelector("#goodmoral-status");
const exportGoodmoralButton = document.querySelector("#export-goodmoral-pdf");
const idreplacementTableBody = document.querySelector("#idreplacement-table-body");
const idreplacementForm = document.querySelector("#idreplacement-form");
const idreplacementStatus = document.querySelector("#idreplacement-status");
const exportIdreplacementButton = document.querySelector("#export-idreplacement-pdf");
const leaveofabsenceTableBody = document.querySelector("#leaveofabsence-table-body");
const leaveofabsenceForm = document.querySelector("#leaveofabsence-form");
const leaveofabsenceStatus = document.querySelector("#leaveofabsence-status");
const exportLeaveofabsenceButton = document.querySelector("#export-leaveofabsence-pdf");
const dashboardActivityBody = document.querySelector("#dashboard-activity-body");
const statActive = document.querySelector("[data-stat='active']");
const statPending = document.querySelector("[data-stat='pending']");
const statResolveCases = document.querySelector("[data-stat='resolvecases']");
const statFollowups = document.querySelector("[data-stat='followups']");
const kpiMinor = document.querySelector("[data-kpi='minor']");
const kpiMajor = document.querySelector("[data-kpi='major']");
const kpiUniform = document.querySelector("[data-kpi='uniform']");
const kpiGatepass = document.querySelector("[data-kpi='gatepass']");
const kpiGoodmoral = document.querySelector("[data-kpi='goodmoral']");
const kpiGoodmoralFlagged = document.querySelector("[data-kpi='goodmoral-flagged']");
const analyticsTotalRecords = document.querySelector("#analytics-total-records");
const analyticsResolutionRate = document.querySelector("#analytics-resolution-rate");
const analyticsPendingActions = document.querySelector("#analytics-pending-actions");
const analyticsRecentShare = document.querySelector("#analytics-recent-share");
const analyticsGoodMoralFlags = document.querySelector("#analytics-goodmoral-flags");
const analyticsModulePill = document.querySelector("#analytics-module-pill");
const analyticsTrendPill = document.querySelector("#analytics-trend-pill");
const analyticsTrendCard = document.querySelector("#analytics-trend-card");
const analyticsTrendChange = document.querySelector("#analytics-trend-change");
const analyticsTrendLabel = document.querySelector("#analytics-trend-label");
const analyticsModuleChart = document.querySelector("#analytics-module-chart");
const analyticsTrendChart = document.querySelector("#analytics-trend-chart");
const analyticsStatusChart = document.querySelector("#analytics-status-chart");
const analyticsStatusKicker = document.querySelector("#analytics-status-kicker");
const analyticsStatusTitle = document.querySelector("#analytics-status-title");
const analyticsStatusPill = document.querySelector("#analytics-status-pill");
const analyticsCollegeTopOffenseCard = document.querySelector("#analytics-college-topoffense-card");
const analyticsCampusTopOffenseList = document.querySelector("#analytics-campus-topoffense-list");
const analyticsCollegeTopOffenseList = document.querySelector("#analytics-college-topoffense-list");
const analyticsTopOffense = document.querySelector("#analytics-top-offense");
const analyticsTopOffenseCount = document.querySelector("#analytics-top-offense-count");
const analyticsBusiestDay = document.querySelector("#analytics-busiest-day");
const analyticsBusiestDayCount = document.querySelector("#analytics-busiest-day-count");
const analyticsAttentionModule = document.querySelector("#analytics-attention-module");
const analyticsAttentionModuleCount = document.querySelector("#analytics-attention-module-count");
const analyticsOpsNote = document.querySelector("#analytics-ops-note");
const analyticsRefreshStamp = document.querySelector("#analytics-refresh-stamp");
const analyticsInsightCards = document.querySelectorAll(".analytics-insight-card[data-insight]");
const analyticsInsightModal = document.querySelector("#analytics-insight-modal");
const analyticsInsightModalTitle = document.querySelector("#analytics-insight-modal-title");
const analyticsInsightModalBody = document.querySelector("#analytics-insight-modal-body");
const goodmoralOffenseModal = document.querySelector("#goodmoral-offense-modal");
const goodmoralOffenseModalTitle = document.querySelector("#goodmoral-offense-modal-title");
const goodmoralOffenseModalSubtitle = document.querySelector("#goodmoral-offense-modal-subtitle");
const goodmoralOffenseModalBody = document.querySelector("#goodmoral-offense-modal-body");
const goodmoralOffenseModalActions = document.querySelector("#goodmoral-offense-modal-actions");
const goodmoralOffenseConfirmBtn = document.querySelector("#goodmoral-offense-confirm-btn");
const sanctionPickerModal = document.querySelector("#sanction-picker-modal");
const sanctionPickerList = document.querySelector("#sanction-picker-list");
const minorSanctionInput = recordForm?.querySelector('input[name="sanction"]') || null;
const majorSanctionInput = majorForm?.querySelector('input[name="sanction"]') || null;
let activeInsightContext = null;
let pendingGoodmoralSubmission = null;
let activeSanctionInput = null;

const SANCTIONS_BY_ARTICLE = [
  {
    article: "Article I",
    sections: [
      {
        section: "Section 1",
        description: "Students agree to follow all university rules and responsibilities",
      },
      {
        section: "Section 2",
        description:
          "Discipline is based on self-respect, respect for authority, and others, promoting a peaceful school environment.",
      },
    ],
  },
  {
    article: "Article II",
    sections: [
      {
        section: "Section 3",
        description:
          "Covers all college students, including Law and Graduate School, as well as OJT and internship students.",
      },
      {
        section: "Section 3.1",
        description:
          "Separate conduct rules apply to laboratory school students (high school and elementary).",
      },
    ],
  },
  {
    article: "Article III",
    sections: [
      {
        section: "Section 4",
        description:
          "Provides definitions such as: Academic freedom, co-/extra-curricular activities, minor vs. major offenses, disciplinary actions (probation, suspension, dismissal, expulsion), university-related terms (authority, community, premises), documents like MDA (Memorandum of Disciplinary Action).",
      },
    ],
  },
  {
    article: "Article IV",
    sections: [
      {
        section: "Section 5",
        description: "Assistant Director - oversees discipline policies across campuses.",
      },
      {
        section: "Section 6",
        description: "OSD Head - manages discipline at the campus level.",
      },
      {
        section: "Section 7",
        description: "OSD Coordinator - handles discipline within colleges/departments.",
      },
    ],
  },
  {
    article: "Article V",
    sections: [
      {
        section: "Section 8",
        description: "Attendance rules (absences, tardiness, excuses).",
      },
      {
        section: "Section 9",
        description: "ID policies (use, replacement, gate pass).",
      },
      {
        section: "Section 10",
        description:
          "Uniform, dress code, and conduct rules (including prohibited attire and behavior).",
      },
    ],
  },
  {
    article: "Article VI",
    sections: [
      {
        section: "Section 11",
        description: "General purpose of discipline rules.",
      },
      {
        section: "Section 12",
        description: "Minor offenses (e.g., dress code violations, disruptions).",
      },
      {
        section: "Section 13",
        description:
          "Major offenses categorized into Sets A-I with increasing severity (e.g., theft, violence, drugs).",
      },
      {
        section: "Section 14",
        description: "Academic dishonesty (cheating, plagiarism) and corresponding sanctions.",
      },
    ],
  },
  {
    article: "Article VII",
    sections: [
      {
        section: "Section 15",
        description: "Covers unlisted offenses, restitution, and disciplinary consequences.",
      },
      {
        section: "Section 16",
        description: "Addresses special or unusual cases.",
      },
      {
        section: "Section 17",
        description: "Consequences to Disciplinary Actions.",
      },
      {
        section: "Section 17.1",
        description: "Sanctioned students may be required to undergo counseling.",
      },
      {
        section: "Section 17.2",
        description:
          "Students cannot attend classes, take exams, submit requirements, or enroll unless cleared by the OSD and the case is resolved first. The complainant is also informed of the outcome.",
      },
      {
        section: "Section 17.3",
        description: "Students may take special exams only for major exams missed due to sanctions.",
      },
      {
        section: "Section 18",
        description: "Complementary to Offenses and Sanctions.",
      },
      {
        section: "Section 18.1",
        description:
          "If a case cannot proceed due to end of semester, it is postponed to the next term unless delay affects fairness.",
      },
      {
        section: "Section 18.2",
        description:
          "If a sanction cannot be served due to end of term, it will be implemented next semester starting the 2nd week unless delay harms justice.",
      },
      {
        section: "Section 18.3",
        description:
          "If suspension cannot be fully served, the student may render community service or extension work instead, depending on severity.",
      },
      {
        section: "Section 18.4",
        description:
          "Community service is allowed during summer if the student can still attend classes, submits a signed request before the sanction starts, receives work from OSD, and submits a journal plus certificate of completion.",
      },
      {
        section: "Section 18.5",
        description:
          "Graduating students remain under case review; if guilty, they must render community service before credentials are released, while non-graduating students follow normal sanctions.",
      },
      {
        section: "Section 18.6",
        description:
          "Newly graduated students with pending cases may be elevated to higher authorities, and honors or awards may be revoked if found guilty.",
      },
      {
        section: "Section 18.7",
        description:
          "Settlement is allowed only for personal offenses such as minor conflicts, but disciplinary action still applies.",
      },
      {
        section: "Section 18.8",
        description:
          "Even if the complainant withdraws the case, the university can continue it, especially if there is suspected pressure or public interest.",
      },
    ],
  },
  {
    article: "Article VIII",
    sections: [
      {
        section: "Section 19",
        description:
          "Step-by-step process including filing complaints, investigation and hearings, decision-making and sanctions.",
      },
    ],
  },
  {
    article: "Article IX",
    sections: [
      {
        section: "Section 20",
        description:
          "Types of boards: University Discipline Board (UDB), Campus Discipline Board (CDB), Local Discipline Board (LDB).",
      },
    ],
  },
  {
    article: "Article X",
    sections: [
      {
        section: "Section 21",
        description: "Records are confidential.",
      },
      {
        section: "Section 22",
        description: "Records are stored separately from academic files.",
      },
      {
        section: "Section 23",
        description:
          "Retention policy: Minor offenses (at least 6 years), Major offenses (permanent).",
      },
    ],
  },
  {
    article: "Article XI",
    sections: [
      {
        section: "Section 24",
        description: "OSD rules override conflicting policies.",
      },
      {
        section: "Section 25",
        description: "Invalid provisions do not affect others.",
      },
      {
        section: "Section 26",
        description: "Annual review of policies.",
      },
      {
        section: "Section 27",
        description: "Changes take effect upon approval.",
      },
    ],
  },
];

const academicYearInput = document.querySelector("#academic-year-input");
const semesterSelect = document.querySelector("#semester-select");
const academicPeriodDisplay = document.querySelector("#academic-period-display");
const academicPeriodLoading = document.querySelector("#academic-period-loading");
const globalLoadingOverlay = document.querySelector("#global-loading-overlay");
const headOrgFilterGroup = document.querySelector("#head-org-filter-group");
const headOrgFilterSelect = document.querySelector("#head-organization-filter");

const minorFilter = document.querySelector("[data-filter-scope='minor']");
const majorFilter = document.querySelector("[data-filter-scope='major']");
const uniformFilter = document.querySelector("[data-filter-scope='uniform']");
const gatepassFilter = document.querySelector("[data-filter-scope='gatepass']");
const goodmoralFilter = document.querySelector("[data-filter-scope='goodmoral']");
const idreplacementFilter = document.querySelector("[data-filter-scope='idreplacement']");
const leaveofabsenceFilter = document.querySelector("[data-filter-scope='leaveofabsence']");

const ANALYTICS_MODULES = [
  { key: "minor", label: "Minor Offense", color: "#ca8a04" },
  { key: "major", label: "Major Offense", color: "#ec4899" },
  { key: "uniform", label: "Non-Wearing Uniform", color: "#0891b2" },
  { key: "gatepass", label: "Gatepass", color: "#0f766e" },
  { key: "goodmoral", label: "Good Moral", color: "#1d4ed8" },
  { key: "idreplacement", label: "ID Replacement", color: "#64748b" },
  { key: "leaveofabsence", label: "Leave of Absence", color: "#059669" },
];

const ANALYTICS_MODULE_COLOR_MAP = Object.fromEntries(
  ANALYTICS_MODULES.map((module) => [module.key, module.color])
);

const TOP_OFFENSE_MODULES = ["minor", "major", "uniform"];
const TOP_OFFENSE_LABELS = {
  minor: "Minor Offense",
  major: "Major Offense",
  uniform: "Non-Wearing Violation",
};

let minorRecords = [];
let majorRecords = [];
let goodmoralTagMinorRecords = [];
let goodmoralTagMajorRecords = [];
let uniformRecords = [];
let gatepassRecords = [];
let goodmoralRecords = [];
let idreplacementRecords = [];
let leaveofabsenceRecords = [];
let currentOrganizationId = null;
let currentUserId = null;
let currentUserRole = localStorage.getItem("userRole") || "";
let selectedHeadOrganizationId = null;
let headFilterInitialized = false;
let hasGlobalHeadAccess = false;
let organizationDirectory = new Map();
let analyticsSummary = null;
let isAcademicPeriodLoading = false;
const ACTIVE_TAB_STORAGE_KEY = "activeTab";

const ROLE_ADMIN = "admin";
const ROLE_HEAD = "head";
const ROLE_COORDINATOR = "coordinator";
const CASE_DISMISSAL_PAGE = "case-dismissal.html";

function logDataFlow(step, details = {}) {
  console.log(`[DataFlow] ${step}`, details);
}

function canEditRecords() {
  return currentUserRole === ROLE_COORDINATOR;
}

function isHeadRole() {
  return currentUserRole === ROLE_HEAD;
}

function canAccessAllOrganizations() {
  return isHeadRole() && hasGlobalHeadAccess;
}

function isAlangilanCampusOrganization(org) {
  const name = String(org?.name || "").trim().toLowerCase();
  const type = String(org?.type || "").trim().toLowerCase();
  return name === "alangilan" && type === "campus";
}

// Mirrors public.can_access_all_organizations() in supabase_rbac_migration.sql: a head account
// only gets cross-organization access when assigned to Alangilan.
function isHeadWithGlobalAccess(role, organizationName) {
  const normalizedRole = String(role || "").trim().toLowerCase();
  const normalizedOrgName = String(organizationName || "").trim().toLowerCase();
  return normalizedRole === ROLE_HEAD && normalizedOrgName === "alangilan";
}

function ensureCoordinatorAccess() {
  if (!canEditRecords()) {
    throw new Error("Read-only access: Head can view and export records only.");
  }
}

function renderRecordActions(recordId) {
  if (!canEditRecords()) {
    return `<span class="text-muted">Read Only</span>`;
  }

  return `
    <button class="btn-edit" type="button" data-action="edit" data-id="${recordId}">Edit</button>
    <button class="btn-delete" type="button" data-action="archive" data-id="${recordId}">Archive</button>
  `;
}

function renderMajorRecordActions(recordId) {
  if (!canEditRecords()) {
    return `<span class="text-muted">Read Only</span>`;
  }

  return `
    <button class="btn-edit" type="button" data-action="edit" data-id="${recordId}">Edit</button>
    <button class="btn-delete" type="button" data-action="archive" data-id="${recordId}">Archive</button>
    <button class="btn-delete" type="button" data-action="dismiss" data-id="${recordId}">Case Dismissal</button>
  `;
}

function applyReadOnlyMode() {
  [recordForm, majorForm, uniformForm, gatepassForm, goodmoralForm, idreplacementForm, leaveofabsenceForm]
    .filter(Boolean)
    .forEach((form) => {
      form.querySelectorAll("input, select, textarea, button").forEach((field) => {
        if (field.type === "button") return;
        if (field.dataset && field.dataset.editCancel !== undefined) return;
        field.disabled = true;
      });

      const submitButton = form.querySelector("[data-submit-label]");
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.dataset.readOnly = "true";
        submitButton.textContent = "Read Only";
      }

      const cancelButton = form.querySelector("[data-edit-cancel]");
      if (cancelButton) {
        cancelButton.classList.add("is-hidden");
      }
    });
}

function applyHeadInterfaceRestrictions() {
  applyReadOnlyMode();

  document.querySelectorAll(".record-form").forEach((form) => form.remove());
  document.querySelectorAll("[data-archive]").forEach((button) => button.remove());

  const archivedRecordsNavLink = document.querySelector('a[href="archived-records.html"]');
  if (archivedRecordsNavLink) {
    archivedRecordsNavLink.remove();
  }

  const brandTitle = document.querySelector(".brand-title");
  if (brandTitle) {
    brandTitle.textContent = "OSD & OGC Monitoring - Head (View Only)";
  }
}

async function getCurrentOrganizationId() {
  const supabase = await getSupabase();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return null;

  if (currentOrganizationId && currentUserId === session.user.id) {
    return currentOrganizationId;
  }

  const { data: account } = await supabase
    .from("user_accounts")
    .select("role, organization_id, organizations(name)")
    .eq("user_id", session.user.id)
    .single();

  currentUserRole = String(account?.role || currentUserRole || "").trim().toLowerCase();
  hasGlobalHeadAccess = isHeadWithGlobalAccess(account?.role, account?.organizations?.name);
  if (currentUserRole) {
    localStorage.setItem("userRole", currentUserRole);
  }

  currentUserId = session.user.id;
  currentOrganizationId = account?.organization_id || null;
  if (currentOrganizationId) {
    localStorage.setItem("organizationId", String(currentOrganizationId));
  } else {
    localStorage.removeItem("organizationId");
  }

  logDataFlow("Resolved user context", {
    userId: currentUserId,
    role: currentUserRole,
    organizationId: currentOrganizationId,
  });

  return currentOrganizationId;
}

async function getScopedReadOrganizationId() {
  if (canAccessAllOrganizations()) {
    return selectedHeadOrganizationId || null;
  }
  return getCurrentOrganizationId();
}

async function initializeHeadOrganizationFilter() {
  if (!canAccessAllOrganizations() || !headOrgFilterGroup || !headOrgFilterSelect) {
    if (headOrgFilterGroup) {
      headOrgFilterGroup.style.display = "none";
    }
    return;
  }

  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("organizations")
    .select("id, name, type")
    .order("type", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    console.error("Failed to load organizations for Head filter:", error);
    return;
  }

  const organizations = data || [];
  if (!organizations.length) return;

  const visibleOrganizations = organizations.filter((org) => !isAlangilanCampusOrganization(org));
  organizationDirectory = new Map(
    organizations.map((org) => [
      Number(org.id),
      {
        name: String(org.name || "").trim(),
        type: String(org.type || "").trim().toLowerCase(),
      },
    ])
  );

  headOrgFilterSelect.innerHTML = [
    '<option value="">All Campuses and Colleges</option>',
    ...visibleOrganizations.map((org) => `<option value="${org.id}">${org.name} (${org.type})</option>`),
  ].join("");

  const storedSelectionRaw = localStorage.getItem("headOrganizationFilterId");
  const storedSelection = Number(storedSelectionRaw || "");
  if (storedSelectionRaw && !Number.isNaN(storedSelection)) {
    const exists = visibleOrganizations.some((org) => Number(org.id) === storedSelection);
    selectedHeadOrganizationId = exists ? storedSelection : null;
  } else {
    selectedHeadOrganizationId = null;
  }

  if (selectedHeadOrganizationId) {
    localStorage.setItem("headOrganizationFilterId", String(selectedHeadOrganizationId));
    headOrgFilterSelect.value = String(selectedHeadOrganizationId);
  } else {
    localStorage.removeItem("headOrganizationFilterId");
    headOrgFilterSelect.value = "";
  }
  headOrgFilterGroup.style.display = "";

  if (!headFilterInitialized) {
    headOrgFilterSelect.addEventListener("change", async () => {
      selectedHeadOrganizationId = Number(headOrgFilterSelect.value) || null;
      if (selectedHeadOrganizationId) {
        localStorage.setItem("headOrganizationFilterId", String(selectedHeadOrganizationId));
      } else {
        localStorage.removeItem("headOrganizationFilterId");
      }
      await reloadAllDataForCurrentScope();
    });
    headFilterInitialized = true;
  }
}

function buildCsv(headers, rows) {
  const escape = (value) => {
    let text = String(value ?? "");
    // A leading = + - @ (or tab/CR) makes spreadsheet apps run the cell as a formula.
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const headerRow = headers.join(",");
  const dataRows = rows.map((row) => headers.map((key) => escape(row[key])).join(","));
  return [headerRow, ...dataRows].join("\n");
}

function downloadCsv(fileName, csvContent) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

async function fetchTableRows(table, dateColumn, queryContext = null) {
  const supabase = await getSupabase();
  const primaryOrderColumn = dateColumn || "id";
  const orgId = queryContext?.orgId !== undefined ? queryContext.orgId : await getScopedReadOrganizationId();
  const period = queryContext?.period ?? getAcademicPeriodRange();
  const runQuery = async ({ useArchivedFilter, periodMode }) => {
    let query = supabase.from(table).select("*");

    if (useArchivedFilter) {
      query = query.or("archived.is.null,archived.eq.false");
    }

    if (orgId) {
      query = query.eq("organization_id", orgId);
    }

    if (period && periodMode === "metadata") {
      const semesterCandidates = getSemesterFilterCandidates(period.semester);
      query = query.eq("academic_year", period.year);
      if (semesterCandidates.length) {
        query = query.in("semester", semesterCandidates);
      }
    }

    return query.order(primaryOrderColumn, { ascending: false }).order("id", { ascending: false });
  };

  const attempts = [];
  const preferredPeriodMode = period ? "metadata" : "none";
  attempts.push({ useArchivedFilter: true, periodMode: preferredPeriodMode });
  attempts.push({ useArchivedFilter: false, periodMode: preferredPeriodMode });

  let lastError = null;

  for (const attempt of attempts) {
    const { data, error } = await runQuery(attempt);
    if (!error) {
      const rows = data || [];
      logDataFlow("Fetch rows success", {
        table,
        rowCount: rows.length,
        organizationId: orgId || null,
        period: period || null,
        attempt,
      });
      console.log("Fetched Data:", rows);
      return rows;
    }

    lastError = error;
    logDataFlow("Fetch rows attempt failed", {
      table,
      attempt,
      message: error.message,
    });
  }

  if (lastError) throw lastError;
  return [];
}

async function fetchGoodMoralTagRows(table, dateColumn, queryContext = null) {
  const supabase = await getSupabase();
  const primaryOrderColumn = dateColumn || "id";
  const orgId = queryContext?.orgId !== undefined ? queryContext.orgId : await getScopedReadOrganizationId();
  let query = supabase.from(table).select("*");

  if (orgId) {
    query = query.eq("organization_id", orgId);
  }

  const { data, error } = await query.order(primaryOrderColumn, { ascending: false }).order("id", { ascending: false });
  if (error) throw error;
  return data || [];
}

async function createRow(table, payload) {
  ensureCoordinatorAccess();
  const supabase = await getSupabase();
  const orgId = await getCurrentOrganizationId();
  if (!orgId) {
    throw new Error("Unable to determine organization for current account.");
  }
  const period = getAcademicPeriodRange();
  const safePayload = {
    ...payload,
    organization_id: orgId,
    archived: false,
    ...(period ? { academic_year: period.year, semester: period.semester } : {}),
  };

  logDataFlow("Create row payload", {
    table,
    organizationId: orgId,
    fields: Object.keys(safePayload),
  });

  const { data, error } = await supabase.from(table).insert(safePayload).select("*").single();

  // No retry without academic_year/semester: a record saved without its period
  // drops out of every period-filtered view. Surface the error instead.
  if (error) throw error;

  logDataFlow("Create row result", {
    table,
    insertedId: data?.id || null,
    organizationId: data?.organization_id || orgId,
  });

  return data || null;
}

async function updateRow(table, id, payload) {
  ensureCoordinatorAccess();
  const supabase = await getSupabase();
  const orgId = await getCurrentOrganizationId();
  const { organization_id, academic_year, semester, ...updatePayload } = payload;

  let query = supabase.from(table).update(updatePayload).eq("id", id);
  if (orgId) query = query.eq("organization_id", orgId);
  const { error } = await query;
  if (error) throw error;
}

async function archiveRow(table, id) {
  ensureCoordinatorAccess();
  const supabase = await getSupabase();
  const orgId = await getCurrentOrganizationId();

  let updateQuery = supabase.from(table).update({ archived: true }).eq("id", id);
  if (orgId) updateQuery = updateQuery.eq("organization_id", orgId);

  const { error } = await updateQuery;
  if (error) throw error;
}

async function dismissMajorRow(id) {
  ensureCoordinatorAccess();
  const supabase = await getSupabase();
  const orgId = await getCurrentOrganizationId();

  const updatePayload = {
    archived: true,
    status: "dismissed",
  };

  let updateQuery = supabase.from(TABLES.major).update(updatePayload).eq("id", id);
  if (orgId) updateQuery = updateQuery.eq("organization_id", orgId);

  const { error } = await updateQuery;
  if (error) throw error;
}

async function deleteRow(table, id) {
  ensureCoordinatorAccess();
  const supabase = await getSupabase();
  const orgId = await getCurrentOrganizationId();
  let query = supabase.from(table).delete().eq("id", id);
  if (orgId) query = query.eq("organization_id", orgId);
  const { error } = await query;
  if (error) throw error;
}

function normalizeDateValue(record) {
  return (
    record.date_of_complaint ||
    record.date ||
    (record.created_at ? String(record.created_at).slice(0, 10) : "")
  );
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = String(value ?? "");
  return element.innerHTML;
}

// ---- Table states (loading / empty / error) and result counts ----
const loadFailures = new Set();

function getRecordTableBodies() {
  return [
    tableBody,
    majorTableBody,
    uniformTableBody,
    gatepassTableBody,
    goodmoralTableBody,
    idreplacementTableBody,
    leaveofabsenceTableBody,
  ].filter(Boolean);
}

function getTableColumnCount(tbody) {
  const headerRows = tbody?.closest("table")?.querySelectorAll("thead tr") || [];
  let maxColumns = 1;
  headerRows.forEach((row) => {
    let columns = 0;
    row.querySelectorAll("th").forEach((cell) => {
      columns += Number(cell.getAttribute("colspan") || 1);
    });
    maxColumns = Math.max(maxColumns, columns);
  });
  return maxColumns;
}

function showTablesLoading() {
  getRecordTableBodies().forEach((tbody) => {
    tbody.innerHTML = `<tr><td colspan="${getTableColumnCount(tbody)}" class="table-state is-loading"><span class="table-state-spinner" aria-hidden="true"></span>Loading records...</td></tr>`;
  });
}

function hasActiveFilters(tbody) {
  const filterBar = tbody?.closest(".tab")?.querySelector(".filter-bar");
  if (!filterBar) return false;
  return [...filterBar.querySelectorAll("input")].some((input) => String(input.value || "").trim() !== "");
}

function getEmptyStateMessage(tbody) {
  if (loadFailures.has(tbody)) {
    return "Records could not be loaded. Check your connection, then reload the page or pick the period again.";
  }
  if (hasActiveFilters(tbody)) {
    return "No records match your search or date range. Clear the filters to see every record.";
  }
  const { year, semester } = getAcademicPeriod();
  if (!canEditRecords()) {
    return `No records for ${semester} AY ${year}.`;
  }
  return `No records for ${semester} AY ${year} yet. Use the form above to add the first one.`;
}

function updateResultCount(filterScope, shown, total) {
  if (!filterScope) return;
  const section = filterScope.closest(".tab") || filterScope.parentElement;
  let counter = section?.querySelector(".result-count");
  if (!counter) {
    counter = document.createElement("p");
    counter.className = "result-count";
    counter.setAttribute("aria-live", "polite");
    const actions = section?.querySelector(".sheet-actions");
    if (actions) actions.prepend(counter);
    else filterScope.insertAdjacentElement("afterend", counter);
  }
  const tbody = section?.querySelector("tbody");
  if (tbody && loadFailures.has(tbody)) {
    counter.textContent = "";
    return;
  }
  counter.textContent =
    shown === total
      ? `${total} record${total === 1 ? "" : "s"}`
      : `Showing ${shown} of ${total} record${total === 1 ? "" : "s"}`;
}

function hasTab(targetId) {
  return [...tabs].some((tab) => tab.id === targetId);
}

function getPreferredTab() {
  const hashTab = String(window.location.hash || "").replace(/^#/, "");
  if (hashTab && hasTab(hashTab)) {
    return hashTab;
  }

  const storedTab = localStorage.getItem(ACTIVE_TAB_STORAGE_KEY);
  if (storedTab && hasTab(storedTab)) {
    return storedTab;
  }

  const currentActiveTab = [...tabs].find((tab) => tab.classList.contains("active"));
  if (currentActiveTab) {
    return currentActiveTab.id;
  }

  return "dashboard";
}

function switchTab(targetId, options = {}) {
  const { persist = true } = options;
  if (!hasTab(targetId)) return;

  tabs.forEach((tab) => {
    tab.classList.toggle("active", tab.id === targetId);
  });
  navButtons.forEach((btn) => {
    const isActive = btn.dataset.tab === targetId;
    btn.classList.toggle("active", isActive);
    if (isActive) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  });

  const activeNavButton = [...navButtons].find((btn) => btn.dataset.tab === targetId);
  const tabLabel = activeNavButton ? activeNavButton.textContent.trim() : "";
  document.title = tabLabel ? `${tabLabel} | OSD & OGC Monitoring` : "OSD & OGC Monitoring Websystem";
  if (window.location.hash !== `#${targetId}`) {
    history.replaceState(null, "", `#${targetId}`);
  }

  if (persist) {
    localStorage.setItem(ACTIVE_TAB_STORAGE_KEY, targetId);
  }
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function isRecordCompleted(moduleKey, record) {
  if (moduleKey === "minor" || moduleKey === "major") {
    return Boolean(String(record.sanction || "").trim() && String(record.date_of_suspension || "").trim());
  }

  return Boolean(String(record.time_out || "").trim());
}

function getAnalyticsEntries() {
  return [
    ...getAnalyticsRecords("minor").map((record) => ({ moduleKey: "minor", label: "Minor Offense", record })),
    ...getAnalyticsRecords("major").map((record) => ({ moduleKey: "major", label: "Major Offense", record })),
    ...getAnalyticsRecords("uniform").map((record) => ({ moduleKey: "uniform", label: "Non-Wearing Uniform", record })),
    ...getAnalyticsRecords("gatepass").map((record) => ({ moduleKey: "gatepass", label: "Gatepass", record })),
    ...getAnalyticsRecords("goodmoral").map((record) => ({ moduleKey: "goodmoral", label: "Good Moral", record })),
    ...getAnalyticsRecords("idreplacement").map((record) => ({ moduleKey: "idreplacement", label: "ID Replacement", record })),
    ...getAnalyticsRecords("leaveofabsence").map((record) => ({ moduleKey: "leaveofabsence", label: "Leave of Absence", record })),
  ].map((entry) => ({
    ...entry,
    date: normalizeDateValue(entry.record),
    completed: isRecordCompleted(entry.moduleKey, entry.record),
  }));
}

function getAnalyticsModuleRows() {
  return ANALYTICS_MODULES.map((module) => {
    const records = getAnalyticsRecords(module.key);
    const completed = records.filter((record) => isRecordCompleted(module.key, record)).length;

    return {
      ...module,
      count: records.length,
      completed,
      pending: Math.max(records.length - completed, 0),
    };
  });
}

function getModuleRecords(moduleKey) {
  if (moduleKey === "minor") return minorRecords;
  if (moduleKey === "major") return majorRecords;
  if (moduleKey === "uniform") return uniformRecords;
  if (moduleKey === "gatepass") return gatepassRecords;
  if (moduleKey === "goodmoral") return goodmoralRecords;
  if (moduleKey === "idreplacement") return idreplacementRecords;
  return leaveofabsenceRecords;
}

// ---- Analytics date range (applies to the Analytics tab only) ----
let analyticsDateRange = { from: "", to: "" };

function hasAnalyticsDateFilter() {
  return Boolean(analyticsDateRange.from || analyticsDateRange.to);
}

function isInAnalyticsRange(moduleKey, record) {
  if (!hasAnalyticsDateFilter()) return true;
  const value = String(getRecordDateValue(moduleKey, record) || "").slice(0, 10);
  if (!value) return false;
  if (analyticsDateRange.from && value < analyticsDateRange.from) return false;
  if (analyticsDateRange.to && value > analyticsDateRange.to) return false;
  return true;
}

function getAnalyticsRecords(moduleKey) {
  const records = getModuleRecords(moduleKey);
  return hasAnalyticsDateFilter() ? records.filter((record) => isInAnalyticsRange(moduleKey, record)) : records;
}

function toIsoDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function describeAnalyticsRange() {
  const { from, to } = analyticsDateRange;
  if (from && to) return `${formatDate(from)} to ${formatDate(to)}`;
  if (from) return `from ${formatDate(from)}`;
  if (to) return `up to ${formatDate(to)}`;
  return "";
}

function syncAnalyticsDateControls(activePreset = null) {
  const fromInput = document.querySelector("#analytics-date-from");
  const toInput = document.querySelector("#analytics-date-to");
  const clearButton = document.querySelector("#analytics-date-clear");
  const note = document.querySelector("#analytics-date-note");
  const period = getAcademicPeriodRange();
  [fromInput, toInput].forEach((input) => {
    if (!input) return;
    input.min = period?.startDate || "";
    input.max = period?.endDate || "";
  });
  if (fromInput) fromInput.value = analyticsDateRange.from;
  if (toInput) toInput.value = analyticsDateRange.to;
  if (clearButton) clearButton.hidden = !hasAnalyticsDateFilter();
  if (note) {
    note.textContent = hasAnalyticsDateFilter() ? `Showing records dated ${describeAnalyticsRange()}.` : "";
  }
  const preset = activePreset ?? (hasAnalyticsDateFilter() ? "" : "all");
  document.querySelectorAll("[data-analytics-range]").forEach((button) => {
    const isActive = button.dataset.analyticsRange === preset;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function setAnalyticsDateRange(from, to, activePreset = null) {
  let start = String(from || "");
  let end = String(to || "");
  if (start && end && start > end) [start, end] = [end, start];
  analyticsDateRange = { from: start, to: end };
  syncAnalyticsDateControls(activePreset);
  renderAnalyticsModule();
}

function initializeAnalyticsDateFilter() {
  const fromInput = document.querySelector("#analytics-date-from");
  const toInput = document.querySelector("#analytics-date-to");
  const clearButton = document.querySelector("#analytics-date-clear");
  if (!fromInput || !toInput) return;

  const onChange = () => setAnalyticsDateRange(fromInput.value, toInput.value);
  fromInput.addEventListener("change", onChange);
  toInput.addEventListener("change", onChange);
  clearButton?.addEventListener("click", () => setAnalyticsDateRange("", "", "all"));

  document.querySelectorAll("[data-analytics-range]").forEach((button) => {
    button.addEventListener("click", () => {
      const preset = button.dataset.analyticsRange;
      if (preset === "all") {
        setAnalyticsDateRange("", "", "all");
        return;
      }
      // Count back from today, or from the end of the semester if it is already over.
      const period = getAcademicPeriodRange();
      const today = toIsoDate(new Date());
      const end = period?.endDate && period.endDate < today ? period.endDate : today;
      const endDate = toSafeDate(`${end}T00:00:00`);
      const startDate = new Date(endDate);
      startDate.setDate(startDate.getDate() - (Number(preset) - 1));
      setAnalyticsDateRange(toIsoDate(startDate), end, preset);
    });
  });
  syncAnalyticsDateControls("all");
}

function getModuleTrendStats(records, moduleKey) {
  const period = getAcademicPeriodRange();
  const buckets = getMonthlyTrendBuckets(period);
  const datedRecords = records
    .map((record) => ({ record, date: moduleKey === "minor" || moduleKey === "major" ? record.date_of_complaint : record.date }))
    .filter((entry) => toSafeDate(entry.date));

  const currentBucket = buckets[buckets.length - 1] || null;
  const previousBucket = buckets[buckets.length - 2] || null;

  const currentCount = currentBucket
    ? datedRecords.filter((entry) => {
        const date = toSafeDate(entry.date);
        return date && getMonthKey(date) === currentBucket.key;
      }).length
    : 0;

  const previousCount = previousBucket
    ? datedRecords.filter((entry) => {
        const date = toSafeDate(entry.date);
        return date && getMonthKey(date) === previousBucket.key;
      }).length
    : 0;

  let percent = 0;
  if (!previousCount && currentCount) {
    percent = 100;
  } else if (previousCount) {
    percent = Math.round(((currentCount - previousCount) / previousCount) * 100);
  }
  percent = clampPercent(percent);

  const direction = percent > 0 ? "up" : percent < 0 ? "down" : "neutral";

  return {
    currentCount,
    previousCount,
    percent,
    direction,
  };
}

function getDaysAgo(date, dayOffset) {
  const clone = new Date(date);
  clone.setHours(0, 0, 0, 0);
  clone.setDate(clone.getDate() - dayOffset);
  return clone;
}

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function getMonthKey(value) {
  const date = value instanceof Date ? value : toSafeDate(value);
  if (!date) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

// Months of the selected semester (e.g. Aug-Dec for First Semester), plus any
// other month that actually has records, in calendar order.
function getMonthlyTrendBuckets(period) {
  if (!period?.year || !period?.semester) return [];
  const keys = new Set();
  const start = toSafeDate(`${analyticsDateRange.from || period.startDate}T00:00:00`);
  const end = toSafeDate(`${analyticsDateRange.to || period.endDate}T00:00:00`);
  if (start && end) {
    const cursor = new Date(start.getFullYear(), start.getMonth(), 1);
    while (cursor <= end) {
      keys.add(getMonthKey(cursor));
      cursor.setMonth(cursor.getMonth() + 1);
    }
  }
  ANALYTICS_MODULES.forEach((module) => {
    getAnalyticsRecords(module.key).forEach((record) => {
      const key = getMonthKey(getRecordDateValue(module.key, record));
      if (key) keys.add(key);
    });
  });

  const sorted = [...keys].sort();
  const years = new Set(sorted.map((key) => key.slice(0, 4)));
  return sorted.map((key) => {
    const monthIndex = Number(key.slice(5, 7)) - 1;
    const label = years.size > 1 ? `${MONTH_LABELS[monthIndex]} '${key.slice(2, 4)}` : MONTH_LABELS[monthIndex];
    return { key, monthIndex, label };
  });
}

function getRecordDateValue(moduleKey, record) {
  const raw = moduleKey === "minor" || moduleKey === "major" ? record.date_of_complaint : record.date;
  return raw || record.created_at || "";
}

function toSafeDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function clampPercent(value) {
  const numeric = Number(value) || 0;
  if (numeric > 100) return 100;
  if (numeric < -100) return -100;
  return numeric;
}

function getModuleColor(moduleKey) {
  return ANALYTICS_MODULE_COLOR_MAP[moduleKey] || "#64748b";
}

function hexToRgba(hex, alpha) {
  const normalized = String(hex || "").replace("#", "").trim();
  const isShort = normalized.length === 3;
  const isLong = normalized.length === 6;
  if (!isShort && !isLong) return `rgba(100, 116, 139, ${alpha})`;

  const parts = isShort
    ? normalized.split("").map((char) => parseInt(char + char, 16))
    : [
        parseInt(normalized.slice(0, 2), 16),
        parseInt(normalized.slice(2, 4), 16),
        parseInt(normalized.slice(4, 6), 16),
      ];

  if (parts.some((value) => Number.isNaN(value))) {
    return `rgba(100, 116, 139, ${alpha})`;
  }

  return `rgba(${parts[0]}, ${parts[1]}, ${parts[2]}, ${alpha})`;
}

function buildTrendSeries(entries, period = getAcademicPeriodRange()) {
  const buckets = getMonthlyTrendBuckets(period);
  if (!buckets.length) {
    return { labels: [], points: [] };
  }

  const labels = buckets.map((bucket) => bucket.label);
  const points = buckets.map((bucket) =>
    entries.filter((entry) => {
      const entryDate = toSafeDate(entry.date);
      return entryDate && getMonthKey(entryDate) === bucket.key;
    }).length
  );
  return { labels, points };
}

function buildModuleTrendSeries(period = getAcademicPeriodRange()) {
  const buckets = getMonthlyTrendBuckets(period);
  if (!buckets.length) {
    return { labels: [], series: [] };
  }

  const labels = buckets.map((bucket) => bucket.label);
  const series = ANALYTICS_MODULES.map((module) => ({
    key: module.key,
    label: module.label,
    color: module.color,
    values: [],
  }));

  for (const bucket of buckets) {
    series.forEach((moduleSeries) => {
      const records = getAnalyticsRecords(moduleSeries.key);
      const count = records.filter((record) => {
        const rawDate = moduleSeries.key === "minor" || moduleSeries.key === "major" ? record.date_of_complaint : record.date;
        const recordDate = toSafeDate(rawDate || record.created_at);
        return recordDate && getMonthKey(recordDate) === bucket.key;
      }).length;
      moduleSeries.values.push(count);
    });
  }

  return {
    labels,
    series,
  };
}

function getOffenseCounts() {
  const counts = new Map();
  [...getAnalyticsRecords("minor"), ...getAnalyticsRecords("major")].forEach((record) => {
    const name = String(record.offense || "").trim();
    if (!name) return;
    const key = name.toLowerCase();
    const current = counts.get(key) || { key: `offense:${key}`, name, count: 0 };
    current.count += 1;
    counts.set(key, current);
  });
  return [...counts.values()].sort((left, right) => {
    if (right.count !== left.count) return right.count - left.count;
    return left.name.localeCompare(right.name);
  });
}

function getTopOffense() {
  const top = getOffenseCounts()[0];
  return top && top.count ? { name: top.name, count: top.count } : null;
}

function buildLocalAnalyticsSummary() {
  const entries = getAnalyticsEntries();
  const modules = getAnalyticsModuleRows();
  const period = getAcademicPeriodRange();
  const totalRecords = entries.length;
  const completedRecords = entries.filter((entry) => entry.completed).length;
  const pendingRecords = Math.max(totalRecords - completedRecords, 0);
  const resolutionRate = totalRecords ? Math.round((completedRecords / totalRecords) * 100) : 0;
  const topModule = [...modules].sort((left, right) => right.count - left.count)[0] || null;
  const topOffense = getTopOffense();
  const trendSeries = buildTrendSeries(entries, period);
  const recentCount = trendSeries.points.length ? Number(trendSeries.points[trendSeries.points.length - 1] || 0) : 0;
  const previousCount = trendSeries.points.length > 1 ? Number(trendSeries.points[trendSeries.points.length - 2] || 0) : 0;
  const changePercent = clampPercent(
    previousCount ? Math.round(((recentCount - previousCount) / previousCount) * 100) : recentCount ? 100 : 0
  );
  const goodMoralFlags = getAnalyticsRecords("goodmoral").filter((record) => record.has_minor_offense).length;

  return {
    generatedAt: new Date().toISOString(),
    totals: {
      totalRecords,
      completedRecords,
      pendingRecords,
      resolutionRate,
      goodMoralFlags,
    },
    modules,
    campus: buildLocalCampusBreakdown(),
    status: {
      completed: completedRecords,
      pending: pendingRecords,
    },
    trend: {
      labels: trendSeries.labels,
      values: trendSeries.points,
      recentCount,
      previousCount,
      changePercent,
    },
    insights: {
      topModule: topModule ? { key: topModule.key, label: topModule.label, count: topModule.count } : null,
      topOffense,
      recentShare: totalRecords ? Math.round((recentCount / totalRecords) * 100) : 0,
    },
  };
}

function buildLocalCampusBreakdown() {
  const grouped = new Map();

  ANALYTICS_MODULES.forEach((module) => {
    const moduleRecords = getAnalyticsRecords(module.key);
    moduleRecords.forEach((record) => {
      const orgId = Number(record?.organization_id || 0);
      if (!orgId) return;

      const current = grouped.get(orgId) || 0;
      grouped.set(orgId, current + 1);
    });
  });

  const rows = Array.from(organizationDirectory.entries()).map(([organizationId, meta]) => ({
    organizationId,
    name: meta?.name || `Organization ${organizationId}`,
    type: meta?.type || "organization",
    count: grouped.get(organizationId) || 0,
  }));

  if (!rows.length) {
    return Array.from(grouped.entries())
      .map(([organizationId, count]) => ({
        organizationId: Number(organizationId),
        name: `Organization ${organizationId}`,
        type: "organization",
        count,
      }))
      .sort((a, b) => {
        if (b.count !== a.count) return b.count - a.count;
        return String(a.name).localeCompare(String(b.name));
      });
  }

  return rows.sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return String(a.name).localeCompare(String(b.name));
  });
}

function buildLocalOffenseMapByOrganization() {
  const offenseMapByOrg = new Map();

  TOP_OFFENSE_MODULES.forEach((moduleKey) => {
    getAnalyticsRecords(moduleKey).forEach((record) => {
      const orgId = Number(record?.organization_id || 0);
      if (!orgId) return;
      // Use the actual offense written on minor/major records; uniform
      // violations have no offense field, so they keep their module label.
      const recordedOffense = moduleKey === "uniform" ? "" : String(record?.offense || "").trim();
      const offenseText = recordedOffense || TOP_OFFENSE_LABELS[moduleKey] || moduleKey;
      const offenseKey = offenseText.toLowerCase();

      if (!offenseMapByOrg.has(orgId)) {
        offenseMapByOrg.set(orgId, new Map());
      }

      const orgMap = offenseMapByOrg.get(orgId);
      const current = orgMap.get(offenseKey) || { offense: offenseText, count: 0 };
      orgMap.set(offenseKey, { offense: current.offense || offenseText, count: current.count + 1 });
    });
  });

  return offenseMapByOrg;
}

function buildTopOffenseRow(organizationId, meta, orgMap, typeOverride) {
  const name = meta?.name || `Organization ${organizationId}`;
  const type = typeOverride || String(meta?.type || "organization").trim().toLowerCase() || "organization";

  if (!orgMap || !orgMap.size) {
    return {
      organizationId,
      name,
      type,
      topOffense: null,
      topOffenseCount: 0,
      totalOffenseRecords: 0,
    };
  }

  const entries = Array.from(orgMap.values());
  const totalOffenseRecords = entries.reduce((sum, item) => sum + Number(item.count || 0), 0);
  const top = entries.sort((left, right) => {
    if (Number(right.count || 0) !== Number(left.count || 0)) {
      return Number(right.count || 0) - Number(left.count || 0);
    }
    return String(left.offense || "").localeCompare(String(right.offense || ""));
  })[0];

  return {
    organizationId,
    name,
    type,
    topOffense: String(top?.offense || "").trim() || null,
    topOffenseCount: Number(top?.count || 0),
    totalOffenseRecords,
  };
}

function buildLocalCampusTopOffenseByOrganization() {
  const offenseMapByOrg = buildLocalOffenseMapByOrganization();
  const collegeAggregate = new Map();

  Array.from(organizationDirectory.entries()).forEach(([organizationId, meta]) => {
    if (String(meta?.type || "").trim().toLowerCase() !== "college") return;
    const orgMap = offenseMapByOrg.get(organizationId);
    if (!orgMap) return;

    orgMap.forEach((entry, offenseKey) => {
      const current = collegeAggregate.get(offenseKey) || { offense: entry.offense, count: 0 };
      collegeAggregate.set(offenseKey, {
        offense: current.offense || entry.offense,
        count: Number(current.count || 0) + Number(entry.count || 0),
      });
    });
  });

  return Array.from(organizationDirectory.entries())
    .filter(([, meta]) => String(meta?.type || "").trim().toLowerCase() === "campus")
    .map(([organizationId, meta]) => {
      const orgMap = String(meta?.name || "").trim().toLowerCase() === "alangilan"
        ? collegeAggregate
        : offenseMapByOrg.get(organizationId);

      return buildTopOffenseRow(organizationId, meta, orgMap, "campus");
    })
    .sort((a, b) => String(a.name).localeCompare(String(b.name)));
}

function getCampusDisplayOrder(name) {
  const normalized = String(name || "").trim().toLowerCase();
  const order = ["alangilan", "balayan", "lobo", "mabini"];
  const index = order.indexOf(normalized);
  return index === -1 ? Number.MAX_SAFE_INTEGER : index;
}

function buildLocalCollegeTopOffenseByOrganization() {
  const offenseMapByOrg = buildLocalOffenseMapByOrganization();

  return Array.from(organizationDirectory.entries())
    .filter(([, meta]) => String(meta?.type || "").trim().toLowerCase() === "college")
    .map(([organizationId, meta]) => buildTopOffenseRow(organizationId, meta, offenseMapByOrg.get(organizationId), "college"))
    .sort((a, b) => String(a.name).localeCompare(String(b.name)));
}

function mergeCampusBreakdown(campusRows) {
  const countsById = new Map();

  (Array.isArray(campusRows) ? campusRows : []).forEach((row) => {
    const organizationId = Number(row?.organizationId || row?.organization_id || 0);
    if (!organizationId) return;
    countsById.set(organizationId, Number(row?.count || 0));
  });

  const directoryRows = Array.from(organizationDirectory.entries()).map(([organizationId, meta]) => ({
    organizationId,
    name: meta?.name || `Organization ${organizationId}`,
    type: meta?.type || "organization",
    count: countsById.get(organizationId) || 0,
  }));

  if (directoryRows.length) {
    return directoryRows.sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return String(a.name).localeCompare(String(b.name));
    });
  }

  return Array.from(countsById.entries())
    .map(([organizationId, count]) => ({
      organizationId,
      name: `Organization ${organizationId}`,
      type: "organization",
      count,
    }))
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return String(a.name).localeCompare(String(b.name));
    });
}

function hasAnyPositiveCampusCount(rows) {
  return Array.isArray(rows) && rows.some((row) => Number(row?.count || 0) > 0);
}

function normalizeAnalyticsSummary(data) {
  const modules = Array.isArray(data?.modules)
    ? data.modules.map((module) => ({
        key: String(module.key || ""),
        label: String(module.label || ""),
        color: getModuleColor(String(module.key || "")),
        count: Number(module.count || 0),
        completed: Number(module.completed || 0),
        pending: Number(module.pending || 0),
      }))
    : [];

  const campus = Array.isArray(data?.campus)
    ? data.campus
        .map((item) => ({
          organizationId: Number(item.organizationId || 0),
          name: String(item.name || "").trim(),
          type: String(item.type || "").trim().toLowerCase(),
          count: Number(item.count || 0),
        }))
        .filter((item) => item.name)
    : [];

  const campusTopOffense = Array.isArray(data?.campusTopOffense)
    ? data.campusTopOffense.map((item) => ({
        organizationId: Number(item.organizationId || 0),
        name: String(item.name || "").trim(),
        type: String(item.type || "").trim().toLowerCase(),
        topOffense: item.topOffense ? String(item.topOffense).trim() : null,
        topOffenseCount: Number(item.topOffenseCount || 0),
        totalOffenseRecords: Number(item.totalOffenseRecords || 0),
      }))
    : [];

  const collegeTopOffense = Array.isArray(data?.collegeTopOffense)
    ? data.collegeTopOffense.map((item) => ({
        organizationId: Number(item.organizationId || 0),
        name: String(item.name || "").trim(),
        type: String(item.type || "").trim().toLowerCase(),
        topOffense: item.topOffense ? String(item.topOffense).trim() : null,
        topOffenseCount: Number(item.topOffenseCount || 0),
        totalOffenseRecords: Number(item.totalOffenseRecords || 0),
      }))
    : [];

  return {
    generatedAt: data?.generatedAt ? String(data.generatedAt) : new Date().toISOString(),
    totals: {
      totalRecords: Number(data?.totals?.totalRecords || 0),
      completedRecords: Number(data?.totals?.completedRecords || 0),
      pendingRecords: Number(data?.totals?.pendingRecords || 0),
      resolutionRate: Number(data?.totals?.resolutionRate || 0),
      goodMoralFlags: Number(data?.totals?.goodMoralFlags || 0),
    },
    modules,
    campus,
    campusTopOffense,
    collegeTopOffense,
    status: {
      completed: Number(data?.status?.completed || data?.totals?.completedRecords || 0),
      pending: Number(data?.status?.pending || data?.totals?.pendingRecords || 0),
    },
    trend: {
      labels: Array.isArray(data?.trend?.labels) ? data.trend.labels : [],
      values: Array.isArray(data?.trend?.values) ? data.trend.values.map((value) => Number(value) || 0) : [],
      recentCount: Number(data?.trend?.recentCount || 0),
      previousCount: Number(data?.trend?.previousCount || 0),
      changePercent: clampPercent(data?.trend?.changePercent),
    },
    insights: {
      topModule: data?.insights?.topModule || null,
      topOffense: data?.insights?.topOffense || null,
      recentShare: Number(data?.insights?.recentShare || 0),
    },
  };
}

function getAnalyticsSummary() {
  return analyticsSummary || buildLocalAnalyticsSummary();
}

function shouldPreferLocalAnalytics(remoteSummary, localSummary) {
  const remoteTotal = Number(remoteSummary?.totals?.totalRecords || 0);
  const localTotal = Number(localSummary?.totals?.totalRecords || 0);
  if (localTotal > 0 && remoteTotal === 0) {
    return true;
  }

  const remoteModuleTotal = Array.isArray(remoteSummary?.modules)
    ? remoteSummary.modules.reduce((sum, module) => sum + Number(module?.count || 0), 0)
    : 0;
  const localModuleTotal = Array.isArray(localSummary?.modules)
    ? localSummary.modules.reduce((sum, module) => sum + Number(module?.count || 0), 0)
    : 0;

  return localModuleTotal > 0 && remoteModuleTotal === 0;
}

function getDailyCounts() {
  const counts = new Map();
  ANALYTICS_MODULES.forEach((module) => {
    getAnalyticsRecords(module.key).forEach((record) => {
      const date = toSafeDate(getRecordDateValue(module.key, record));
      if (!date) return;
      const key = date.toISOString().slice(0, 10);
      counts.set(key, (counts.get(key) || 0) + 1);
    });
  });
  return [...counts.entries()]
    .map(([date, count]) => ({ date, label: formatDate(date), count }))
    .sort((left, right) => right.count - left.count || (left.date < right.date ? 1 : -1));
}

function getBusiestDay() {
  const top = getDailyCounts()[0];
  return top ? { label: top.label, count: top.count } : null;
}

function getAttentionModule(modules) {
  if (!Array.isArray(modules) || !modules.length) return null;
  const module = [...modules].sort((left, right) => (right.pending || 0) - (left.pending || 0))[0];
  if (!module || !module.pending) return null;
  return module;
}

function getTopOffenseBreakdown(limit = 6) {
  return getOffenseCounts().slice(0, limit);
}

function getCategoryRecords(categoryKey, limit = 10) {
  if (String(categoryKey || "").startsWith("offense:")) {
    const offenseKey = categoryKey.slice("offense:".length);
    return [
      ...getAnalyticsRecords("minor").map((record) => ({ record, module: "Minor Offense" })),
      ...getAnalyticsRecords("major").map((record) => ({ record, module: "Major Offense" })),
    ]
      .filter(({ record }) => String(record.offense || "").trim().toLowerCase() === offenseKey)
      .map(({ record, module }) => ({
        categoryKey,
        module,
        date: normalizeDateValue(record),
        name: record.name_of_student || "",
        srCode: record.sr_code || "",
        detail: String(record.sanction || "").trim() ? `Sanction: ${record.sanction}` : "No sanction yet",
        rawDate: normalizeDateValue(record),
      }))
      .sort((left, right) => (toSafeDate(right.rawDate)?.getTime() || 0) - (toSafeDate(left.rawDate)?.getTime() || 0))
      .slice(0, limit);
  }

  const module = ANALYTICS_MODULES.find((item) => item.key === categoryKey);
  if (!module) return [];

  return getAnalyticsRecords(module.key)
    .map((record) => {
      const detail =
        module.key === "minor" || module.key === "major"
          ? String(record.offense || "").trim()
          : module.key === "goodmoral"
            ? String(record.purpose || "").trim()
            : module.key === "leaveofabsence"
              ? String(record.semester_period_covered || "").trim()
              : String(record.reason || "").trim();

      return {
        categoryKey: module.key,
        module: module.label,
        date: normalizeDateValue(record),
        name: record.name_of_student || record.name || "",
        srCode: record.sr_code || "",
        detail,
        rawDate: normalizeDateValue(record),
      };
    })
    .sort((left, right) => {
      const leftDate = toSafeDate(left.rawDate)?.getTime() || 0;
      const rightDate = toSafeDate(right.rawDate)?.getTime() || 0;
      return rightDate - leftDate;
    })
    .slice(0, limit);
}

function getBusiestDays(limit = 6) {
  return getDailyCounts()
    .slice(0, limit)
    .map(({ label, count }) => ({ label, count }));
}

function getInsightModalPayload(insightKey) {
  const analytics = getAnalyticsSummary();
  if (insightKey === "top-offense") {
    const rows = getTopOffenseBreakdown(8);
    return {
      title: "Top Offense Details",
      items: rows,
    };
  }

  if (insightKey === "busiest-day") {
    const rows = getBusiestDays(8);
    return {
      title: "Busiest Day Breakdown",
      items: rows.length
        ? rows.map((row) => ({ label: row.label, value: `${row.count} records` }))
        : [{ label: "No activity in selected semester and academic year", value: "--" }],
    };
  }

  const pending = analytics.totals?.pendingRecords || 0;
  const resolution = analytics.totals?.resolutionRate || 0;
  const recentShare = analytics.insights?.recentShare || 0;
  const generatedAt = formatGeneratedAt(analytics.generatedAt);
  return {
    title: "Analyst Notes Details",
    items: [
      { label: "Pending Records", value: String(pending) },
      { label: "Resolution Rate", value: `${resolution}%` },
      { label: "Recent Activity Share", value: `${recentShare}%` },
      { label: "Last Refresh", value: generatedAt.replace("Updated ", "") },
    ],
  };
}

function openInsightModal(insightKey) {
  if (!analyticsInsightModal || !analyticsInsightModalTitle || !analyticsInsightModalBody) return;
  const payload = getInsightModalPayload(insightKey);
  activeInsightContext = insightKey;
  analyticsInsightModalTitle.textContent = payload.title;
  if (insightKey === "top-offense") {
    const items = Array.isArray(payload.items) && payload.items.length
      ? payload.items
      : ANALYTICS_MODULES.map((module) => ({ key: module.key, name: module.label, count: 0 }));

    const defaultCategoryKey = items[0]?.key || ANALYTICS_MODULES[0]?.key || "";
    const renderTopOffenseView = (selectedCategoryKey) => {
      const selectedCategory = items.find((item) => item.key === selectedCategoryKey) || null;
      const selectedRecords = selectedCategoryKey ? getCategoryRecords(selectedCategoryKey, 10) : [];
      const selectedCount = selectedCategory?.count || 0;
      const selectedLabel = selectedCategory?.name || "Select a category";

      analyticsInsightModalBody.innerHTML = `
        <div class="analytics-insight-drilldown">
          <div class="analytics-insight-drill-list">
            <div class="analytics-insight-drill-hint">Select a category to view the matching records below.</div>
            ${items
              .map(
                (item) => `
                  <button type="button" class="analytics-insight-drill-item ${item.key === selectedCategoryKey ? "is-active" : ""}" data-offense-row="${escapeHtml(item.key)}">
                    <strong>${escapeHtml(item.name)}</strong>
                    <span>${item.count} records</span>
                  </button>
                `
              )
              .join("")}
          </div>
          <div class="analytics-insight-records-panel">
            <div class="analytics-insight-records-head">
              <div>
                <strong>${escapeHtml(selectedLabel)}</strong>
                <span>${selectedCount} total records</span>
              </div>
              <span class="analytics-insight-records-count">Latest first</span>
            </div>
            <div class="analytics-insight-records-list">
              ${selectedRecords.length
                ? selectedRecords
                    .map(
                      (record) => `
                        <div class="analytics-insight-record-item">
                          <div>
                            <strong>${escapeHtml(record.name)}</strong>
                            <span>${escapeHtml(record.module)} • ${escapeHtml(formatDate(record.date))}</span>
                            <small>${escapeHtml(record.detail || "No additional detail")}</small>
                          </div>
                          <small>${escapeHtml(record.srCode)}</small>
                        </div>
                      `
                    )
                    .join("")
                : '<div class="analytics-insight-empty-state">No records found for this category.</div>'}
            </div>
          </div>
        </div>
      `;
    };

    analyticsInsightModalBody.dataset.insightMode = "top-offense";
    analyticsInsightModalBody.innerHTML = "";
    renderTopOffenseView(defaultCategoryKey);
    analyticsInsightModalBody.dataset.selectedOffense = defaultCategoryKey;
    activeInsightContext = { type: "top-offense", render: renderTopOffenseView };
  } else {
    analyticsInsightModalBody.dataset.insightMode = insightKey;
    analyticsInsightModalBody.innerHTML = payload.items
      .map(
        (item) => `
          <div class="analytics-insight-modal-item">
            <strong>${escapeHtml(item.label)}</strong>
            <span>${escapeHtml(item.value)}</span>
          </div>
        `
      )
      .join("");
  }
  analyticsInsightModal.hidden = false;
}

function closeInsightModal() {
  if (!analyticsInsightModal) return;
  analyticsInsightModal.hidden = true;
  activeInsightContext = null;
}

function initializeInsightModal() {
  if (!analyticsInsightCards.length || !analyticsInsightModal) return;

  analyticsInsightCards.forEach((card) => {
    const insightKey = card.dataset.insight;
    if (!insightKey) return;
    card.addEventListener("click", () => openInsightModal(insightKey));
    card.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      openInsightModal(insightKey);
    });
  });

  analyticsInsightModal.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest("[data-insight-modal-close='true']")) {
      closeInsightModal();
      return;
    }

    if (activeInsightContext && activeInsightContext.type === "top-offense") {
      const offenseButton = target.closest("[data-offense-row]");
      if (offenseButton) {
        const offenseName = offenseButton.getAttribute("data-offense-row") || "";
        activeInsightContext.render(offenseName);
      }
    }
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && analyticsInsightModal && !analyticsInsightModal.hidden) {
      closeInsightModal();
    }
  });
}

function formatSanctionSelection(article, section) {
  return `${article} - ${section}`;
}

function renderSanctionPicker() {
  if (!sanctionPickerList) return;
  const selected = String(activeSanctionInput?.value || "").trim();

  sanctionPickerList.innerHTML = SANCTIONS_BY_ARTICLE.map((entry, index) => {
    const rows = entry.sections
      .map((row) => {
        const selection = formatSanctionSelection(entry.article, row.section);
        const isSelected = selection === selected;
        return `
          <button
            type="button"
            class="sanction-picker-option ${isSelected ? "is-selected" : ""}"
            data-sanction-article="${escapeHtml(entry.article)}"
            data-sanction-section="${escapeHtml(row.section)}"
          >
            <strong>${escapeHtml(row.section)}</strong>
            <span>${escapeHtml(row.description)}</span>
          </button>
        `;
      })
      .join("");

    return `
      <details class="sanction-picker-article" ${index === 0 ? "open" : ""}>
        <summary>${escapeHtml(entry.article)}</summary>
        <div class="sanction-picker-article-body">${rows}</div>
      </details>
    `;
  }).join("");
}

function openSanctionPicker(input) {
  if (!sanctionPickerModal || !sanctionPickerList || !input) return;
  activeSanctionInput = input;
  renderSanctionPicker();
  sanctionPickerModal.hidden = false;
}

function closeSanctionPicker() {
  if (!sanctionPickerModal) return;
  sanctionPickerModal.hidden = true;
  activeSanctionInput = null;
}

function initializeSanctionPicker() {
  if (!sanctionPickerModal || !sanctionPickerList) return;

  const sanctionInputs = [minorSanctionInput, majorSanctionInput].filter(Boolean);
  sanctionInputs.forEach((input) => {
    input.readOnly = true;
    input.setAttribute("aria-haspopup", "dialog");
    input.setAttribute("autocomplete", "off");
    input.addEventListener("click", () => openSanctionPicker(input));
    input.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      openSanctionPicker(input);
    });
  });

  sanctionPickerModal.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    if (target.closest("[data-sanction-modal-close='true']")) {
      closeSanctionPicker();
      return;
    }

    const option = target.closest("[data-sanction-article][data-sanction-section]");
    if (!option || !activeSanctionInput) return;

    const article = option.getAttribute("data-sanction-article") || "";
    const section = option.getAttribute("data-sanction-section") || "";
    const value = formatSanctionSelection(article, section);
    activeSanctionInput.value = value;
    activeSanctionInput.dispatchEvent(new Event("input", { bubbles: true }));
    activeSanctionInput.dispatchEvent(new Event("change", { bubbles: true }));
    closeSanctionPicker();
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sanctionPickerModal && !sanctionPickerModal.hidden) {
      closeSanctionPicker();
    }
  });
}

function formatGeneratedAt(value) {
  if (!value) return "Updated just now";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Updated just now";
  return `Updated ${date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })}`;
}

function formatTrendChange(changePercent, recentCount, previousCount) {
  const safeChangePercent = clampPercent(changePercent);

  if (!previousCount && !recentCount) {
    return {
      value: "0%",
      label: "No change vs prior month",
      direction: "neutral",
    };
  }

  if (!previousCount && recentCount) {
    return {
      value: "+100%",
      label: "Increase vs prior month",
      direction: "up",
    };
  }

  const direction = safeChangePercent > 0 ? "up" : safeChangePercent < 0 ? "down" : "neutral";
  const label = direction === "up" ? "Increase vs prior month" : direction === "down" ? "Decrease vs prior month" : "No change vs prior month";

  return {
    value: `${safeChangePercent > 0 ? "+" : safeChangePercent < 0 ? "" : ""}${safeChangePercent}%`,
    label,
    direction,
  };
}

function formatModuleChangeBadge(stats) {
  if (!stats.previousCount && !stats.currentCount) {
    return {
      value: "0%",
      label: "no activity",
      direction: "neutral",
    };
  }

  if (!stats.previousCount && stats.currentCount) {
    return {
      value: "+100%",
      label: "new activity",
      direction: "up",
    };
  }

  const sign = stats.percent > 0 ? "+" : "";
  const label = stats.direction === "up" ? "increase" : stats.direction === "down" ? "decrease" : "no change";
  return {
    value: `${sign}${stats.percent}%`,
    label: `${label} vs prior month`,
    direction: stats.direction,
  };
}

function renderAnalyticsBarList(container, rows) {
  if (!container) return;

  if (!rows.length) {
    container.innerHTML = '<div class="analytics-chart-empty">No records available yet.</div>';
    return;
  }

  const sortedRows = [...rows].sort((left, right) => {
    if (right.count !== left.count) return right.count - left.count;
    return left.label.localeCompare(right.label);
  });
  const totalCount = sortedRows.reduce((sum, row) => sum + row.count, 0);
  const maxCount = Math.max(...sortedRows.map((row) => row.count), 1);

  container.innerHTML = `
    <div class="analytics-module-stack">
      ${sortedRows
        .map((row, index) => {
          const stats = getModuleTrendStats(getAnalyticsRecords(row.key), row.key);
          const changeBadge = formatModuleChangeBadge(stats);
          const moduleColor = getModuleColor(row.key);
          const moduleSoftColor = hexToRgba(moduleColor, 0.12);
          const moduleBorderColor = hexToRgba(moduleColor, 0.34);
          const sharePercent = totalCount ? Math.round((row.count / totalCount) * 100) : 0;
          const completionRate = row.count ? Math.round((row.completed / row.count) * 100) : 0;
          const widthPercent = Math.max((row.count / maxCount) * 100, 8);
          return `
            <section class="analytics-module-tile ${changeBadge.direction}" style="--module-color:${escapeHtml(moduleColor)}; --module-soft-color:${escapeHtml(moduleSoftColor)}; --module-border-color:${escapeHtml(moduleBorderColor)};">
              <div class="analytics-module-tile-head">
                <p class="analytics-module-name"><span class="analytics-module-name-dot" style="background:${escapeHtml(moduleColor)};"></span>${index + 1}. ${escapeHtml(row.label)}</p>
                <div class="analytics-module-badge ${changeBadge.direction}" title="${escapeHtml(changeBadge.label)}">
                  <strong>${changeBadge.value}</strong>
                </div>
              </div>
              <div class="analytics-module-count">${row.count} <span>records</span></div>
              <div class="analytics-module-bar" aria-hidden="true">
                <span style="width:${widthPercent}%;"></span>
              </div>
              <div class="analytics-module-meta">
                <span>${row.pending} pending</span>
                <span>${completionRate}% done</span>
                <span>${sharePercent}% share</span>
              </div>
            </section>
          `;
        })
        .join("")}
    </div>
  `;
}

function renderAnalyticsTrendChart(container, labels, seriesRows) {
  if (!container) return;

  const activeSeries = (seriesRows || []).filter(
    (series) => Array.isArray(series.values) && series.values.some((value) => value > 0)
  );

  if (!labels.length || !activeSeries.length) {
    container.innerHTML = '<div class="analytics-chart-empty">No records in the selected dates.</div>';
    return;
  }

  const totalsByDay = labels.map((label, index) => {
    const total = activeSeries.reduce((sum, series) => sum + Number(series.values[index] || 0), 0);
    return { label, total, index };
  });
  const maxValue = Math.max(...totalsByDay.map((item) => item.total), 1);
  const tickStep = Math.max(Math.ceil(labels.length / 6), 1);

  const barsMarkup = totalsByDay
    .map((item) => {
      const detailRows = activeSeries
        .filter((series) => Number(series.values[item.index] || 0) > 0)
        .map(
          (series) => `
            <div class="analytics-trend-tooltip-row">
              <span class="analytics-trend-legend-swatch" style="background:${series.color};"></span>
              <span>${escapeHtml(series.label)}: ${series.values[item.index]} records</span>
            </div>
          `
        );
      const detailsHtml = detailRows.length
        ? detailRows.join("")
        : '<div class="analytics-trend-tooltip-row"><span>No module activity</span></div>';
      return `
        <div class="analytics-trend-bar-wrap">
          <div class="analytics-trend-bar-track">
            <div class="analytics-trend-bar-fill" style="height:${Math.max((item.total / maxValue) * 100, item.total ? 8 : 0)}%;">
              <span class="analytics-trend-bar-value">${item.total}</span>
              <div class="analytics-trend-bar-tooltip">
                <strong>${escapeHtml(item.label)}: ${item.total} total</strong>
                <div>${detailsHtml}</div>
              </div>
            </div>
          </div>
          ${item.index % tickStep === 0 || item.index === totalsByDay.length - 1
            ? `<span class="analytics-trend-bar-label">${escapeHtml(item.label)}</span>`
            : '<span class="analytics-trend-bar-label is-ghost">.</span>'}
        </div>
      `;
    })
    .join("");

  container.innerHTML = `
    <div class="analytics-trend-wrap">
      <div class="analytics-trend-bar-chart" style="--trend-columns:${Math.max(totalsByDay.length, 1)};" role="img" aria-label="Selected semester activity bar chart">
        ${barsMarkup}
      </div>
      <div class="analytics-trend-legend" aria-label="Trend legend">
        ${activeSeries
          .map(
            (series) => `
              <div class="analytics-trend-legend-item">
                <span class="analytics-trend-legend-swatch" style="background:${series.color};"></span>
                <span>${escapeHtml(series.label)}</span>
              </div>
            `
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderAnalyticsDonutChart(container, segments) {
  if (!container) return;

  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  if (!total) {
    container.innerHTML = '<div class="analytics-chart-empty">No status data available yet.</div>';
    return;
  }

  const size = 280;
  const radius = 92;
  const strokeWidth = 28;
  const circumference = 2 * Math.PI * radius;
  let accumulated = 0;

  const circles = segments
    .filter((segment) => segment.value > 0)
    .map((segment) => {
      const dashLength = (segment.value / total) * circumference;
      const circle = `
        <circle
          cx="${size / 2}"
          cy="${size / 2}"
          r="${radius}"
          fill="none"
          stroke="${segment.color}"
          stroke-width="${strokeWidth}"
          stroke-linecap="round"
          stroke-dasharray="${dashLength} ${circumference - dashLength}"
          stroke-dashoffset="${-accumulated}"
          transform="rotate(-90 ${size / 2} ${size / 2})"
        ></circle>
      `;
      accumulated += dashLength;
      return circle;
    });

  const completedSegment = segments.find((segment) => String(segment.label || "").toLowerCase() === "completed");
  const completedValue = completedSegment ? completedSegment.value : 0;
  const completedPercent = total ? Math.round((completedValue / total) * 100) : 0;

  container.innerHTML = `
    <div class="analytics-donut-wrap">
      <svg viewBox="0 0 ${size} ${size}" class="analytics-svg analytics-donut-svg" role="img" aria-label="Open versus completed chart">
        <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="rgba(15, 23, 42, 0.08)" stroke-width="${strokeWidth}"></circle>
        ${circles.join("")}
        <text x="${size / 2}" y="${size / 2 - 14}" class="analytics-donut-value">${total}</text>
        <text x="${size / 2}" y="${size / 2 + 8}" class="analytics-donut-label">records</text>
        <text x="${size / 2}" y="${size / 2 + 30}" class="analytics-donut-subvalue">${completedPercent}% completed</text>
      </svg>
      <div class="analytics-donut-legend">
        ${segments
          .map(
            (segment) => `
              <div class="analytics-legend-item">
                <span class="analytics-legend-swatch" style="background: ${segment.color};"></span>
                <span>${escapeHtml(segment.label)}</span>
                <span>${segment.value} (${total ? Math.round((segment.value / total) * 100) : 0}%)</span>
              </div>
            `
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderAnalyticsCampusChart(container, campusData) {
  if (!container) return;

  const buildLegendRows = (rows, getColor) => rows
    .map((campus) => {
      const typeLabel = campus.type === "campus" ? "Campus" : campus.type === "college" ? "College" : "Org";
      const rowColor = typeof getColor === "function" ? getColor(campus) : "#cbd5e1";
      return `
        <div class="analytics-campus-row ${Number(campus.count || 0) === 0 ? "is-zero" : ""}">
          <span class="analytics-campus-swatch" style="background:${rowColor};"></span>
          <span class="analytics-campus-name">${escapeHtml(campus.name || "")}</span>
          <span class="analytics-campus-count">${Number(campus.count || 0)}</span>
          <span class="analytics-campus-type">${typeLabel}</span>
        </div>
      `;
    })
    .join("");

  if (!campusData || !campusData.length) {
    container.innerHTML = `
      <div class="analytics-campus-wrap analytics-donut-wrap no-graph">
        <div class="analytics-campus-list">
          <div class="analytics-chart-empty" style="min-height:auto; padding:12px 14px;">No campus data available yet.</div>
        </div>
      </div>
    `;
    return;
  }

  const total = campusData.reduce((sum, campus) => sum + campus.count, 0);
  if (!total) {
    const zeroLegend = buildLegendRows(campusData);

    container.innerHTML = `
      <div class="analytics-campus-wrap analytics-donut-wrap no-graph">
        <div class="analytics-campus-list">${zeroLegend}</div>
      </div>
    `;
    return;
  }

  const size = 280;
  const radius = 92;
  const strokeWidth = 28;
  const circumference = 2 * Math.PI * radius;
  let accumulated = 0;

  const fixedOrgColors = {
    alangilan: "#a41321",
    mabini: "#0f766e",
    balayan: "#1d4ed8",
    lobo: "#0891b2",
    cics: "#ec4899",
    coe: "#f59e0b",
    cet: "#64748b",
    cafad: "#059669",
  };

  const fallbackPalette = [
    "#a41321", "#ec4899", "#0891b2", "#0f766e", "#1d4ed8", "#64748b", "#059669", "#f59e0b",
  ];

  const hashString = (text) => {
    let hash = 0;
    const normalized = String(text || "");
    for (let i = 0; i < normalized.length; i += 1) {
      hash = (hash << 5) - hash + normalized.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  };

  const getOrganizationColor = (campus) => {
    const nameKey = String(campus.name || "").trim().toLowerCase();
    if (nameKey && fixedOrgColors[nameKey]) {
      return fixedOrgColors[nameKey];
    }
    const key = campus.organizationId || nameKey || campus.name || "organization";
    return fallbackPalette[hashString(key) % fallbackPalette.length];
  };

  const circles = campusData
    .filter((campus) => campus.count > 0)
    .map((campus) => {
      const dashLength = (campus.count / total) * circumference;
      const color = getOrganizationColor(campus);
      const percent = total ? Math.round((campus.count / total) * 100) : 0;
      const typeLabel = campus.type === "campus"
        ? "Campus"
        : campus.type === "college"
          ? "College"
          : "Organization";
      const tooltip = `${campus.name}: ${campus.count} (${percent}%)`;
      const circle = `
        <circle
          cx="${size / 2}"
          cy="${size / 2}"
          r="${radius}"
          fill="none"
          stroke="${color}"
          stroke-width="${strokeWidth}"
          stroke-linecap="round"
          stroke-dasharray="${dashLength} ${circumference - dashLength}"
          stroke-dashoffset="${-accumulated}"
          transform="rotate(-90 ${size / 2} ${size / 2})"
          data-campus-name="${escapeHtml(campus.name)}"
          data-campus-type="${escapeHtml(typeLabel)}"
          data-campus-count="${campus.count}"
          data-campus-percent="${percent}"
        >
        </circle>
      `;
      accumulated += dashLength;
      return { circle, color, typeLabel, tooltip, ...campus };
    });

  const legendsMarkup = buildLegendRows(campusData, getOrganizationColor);

  container.innerHTML = `
    <div class="analytics-campus-wrap analytics-donut-wrap">
      <div class="analytics-campus-chart-shell">
        <svg viewBox="0 0 ${size} ${size}" class="analytics-svg analytics-donut-svg" role="img" aria-label="Campus distribution chart">
          <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="rgba(15, 23, 42, 0.08)" stroke-width="${strokeWidth}"></circle>
          ${circles.map((c) => c.circle).join("")}
          <text x="${size / 2}" y="${size / 2 - 14}" class="analytics-donut-value">${total}</text>
          <text x="${size / 2}" y="${size / 2 + 8}" class="analytics-donut-label">records</text>
        </svg>
        <div class="analytics-campus-tooltip" aria-hidden="true"></div>
      </div>
      <div class="analytics-campus-list">
        ${legendsMarkup}
      </div>
    </div>
  `;

  const tooltip = container.querySelector(".analytics-campus-tooltip");
  const chartShell = container.querySelector(".analytics-campus-chart-shell");
  const svg = container.querySelector(".analytics-donut-svg");
  const showTooltip = (event, circle) => {
    if (!tooltip || !circle || !chartShell) return;
    const name = circle.getAttribute("data-campus-name") || "";
    const type = circle.getAttribute("data-campus-type") || "";
    const count = circle.getAttribute("data-campus-count") || "0";
    const percent = circle.getAttribute("data-campus-percent") || "0";
    tooltip.innerHTML = `<strong>${escapeHtml(name)}</strong><span>${escapeHtml(type)} · ${count} · ${percent}%</span>`;
    tooltip.classList.add("is-visible");
    const rect = chartShell.getBoundingClientRect();
    const x = Math.min(Math.max(event.clientX - rect.left + 14, 12), rect.width - 180);
    const y = Math.min(Math.max(event.clientY - rect.top + 14, 12), rect.height - 64);
    tooltip.style.left = `${x}px`;
    tooltip.style.top = `${y}px`;
  };

  const hideTooltip = () => {
    if (tooltip) {
      tooltip.classList.remove("is-visible");
    }
  };

  svg?.querySelectorAll("circle[data-campus-name]").forEach((circle) => {
    circle.addEventListener("pointerenter", (event) => showTooltip(event, circle));
    circle.addEventListener("pointermove", (event) => showTooltip(event, circle));
    circle.addEventListener("pointerleave", hideTooltip);
  });
}

function renderAnalyticsModule(summary = null) {
  const remoteSummary = summary || getAnalyticsSummary();
  const localSummary = buildLocalAnalyticsSummary();
  const analytics =
    hasAnalyticsDateFilter() || shouldPreferLocalAnalytics(remoteSummary, localSummary) ? localSummary : remoteSummary;
  const activePeriod = getAcademicPeriodRange();
  const trendTitle = hasAnalyticsDateFilter()
    ? describeAnalyticsRange()
    : activePeriod
      ? `${activePeriod.semester} AY ${activePeriod.year}`
      : "Selected Academic Period";
  const totalRecords = analytics.totals.totalRecords;
  const completedRecords = analytics.totals.completedRecords;
  const pendingRecords = analytics.totals.pendingRecords;
  const resolutionRate = analytics.totals.resolutionRate;
  const goodMoralFlags = analytics.totals.goodMoralFlags || 0;
  const recentShare = analytics.insights.recentShare || 0;
  const backlogRate = totalRecords ? Math.round((pendingRecords / totalRecords) * 100) : 0;
  const topModule = analytics.insights.topModule;
  const topOffense = analytics.insights.topOffense;
  const busiestDay = getBusiestDay();
  const attentionModule = getAttentionModule(analytics.modules);
  const trendChange = formatTrendChange(
    analytics.trend.changePercent,
    analytics.trend.recentCount,
    analytics.trend.previousCount
  );
  if (analyticsTotalRecords) analyticsTotalRecords.textContent = String(totalRecords);
  if (analyticsResolutionRate) analyticsResolutionRate.textContent = `${resolutionRate}%`;
  if (analyticsPendingActions) analyticsPendingActions.textContent = String(pendingRecords);
  if (analyticsRecentShare) analyticsRecentShare.textContent = `${recentShare}%`;
  if (analyticsGoodMoralFlags) analyticsGoodMoralFlags.textContent = String(goodMoralFlags);
  if (analyticsModulePill) {
    analyticsModulePill.textContent = topModule ? `Top module: ${topModule.label}` : "Top module: --";
  }
  if (analyticsTopOffense) {
    analyticsTopOffense.textContent = topOffense ? topOffense.name : "No offense data yet";
  }
  if (analyticsTopOffenseCount) {
    analyticsTopOffenseCount.textContent = topOffense
      ? `${topOffense.count} case${topOffense.count === 1 ? "" : "s"} ${hasAnalyticsDateFilter() ? "in this range" : "this period"}`
      : "No records yet";
  }
  if (analyticsBusiestDay) {
    analyticsBusiestDay.textContent = busiestDay ? busiestDay.label : "No activity window";
  }
  if (analyticsBusiestDayCount) {
    analyticsBusiestDayCount.textContent = busiestDay
      ? `${busiestDay.count} record${busiestDay.count === 1 ? "" : "s"} logged that day`
      : "No activity yet";
  }
  if (analyticsAttentionModule) {
    analyticsAttentionModule.textContent = attentionModule ? attentionModule.label : "All modules stable";
  }
  if (analyticsAttentionModuleCount) {
    analyticsAttentionModuleCount.textContent = attentionModule
      ? `${attentionModule.pending} pending records`
      : "No pending records";
  }
  if (analyticsOpsNote) {
    analyticsOpsNote.textContent = backlogRate >= 50
      ? "Backlog pressure is high"
      : backlogRate >= 30
        ? "Monitor closure velocity"
        : "Case flow is healthy";
  }
  if (analyticsRefreshStamp) {
    analyticsRefreshStamp.textContent = formatGeneratedAt(analytics.generatedAt);
  }
  if (analyticsTrendPill) analyticsTrendPill.textContent = trendTitle;
  if (analyticsTrendChange) analyticsTrendChange.textContent = trendChange.value;
  if (analyticsTrendLabel) analyticsTrendLabel.textContent = trendChange.label;
  if (analyticsTrendCard) {
    analyticsTrendCard.classList.remove("is-up", "is-down", "is-neutral");
    analyticsTrendCard.classList.add(`is-${trendChange.direction}`);
  }

  renderAnalyticsBarList(analyticsModuleChart, analytics.modules);
  const moduleTrend = buildModuleTrendSeries(activePeriod);
  renderAnalyticsTrendChart(analyticsTrendChart, moduleTrend.labels, moduleTrend.series);

  // Head in All Campuses mode sees the status card as campus/college distribution.
  const remoteOrLocalCampus = Array.isArray(analytics.campus) ? analytics.campus : buildLocalCampusBreakdown();
  let campusData = mergeCampusBreakdown(remoteOrLocalCampus);

  // Defensive fallback: if grouped campus counts are all zero but records exist, rebuild from loaded rows.
  if (!hasAnyPositiveCampusCount(campusData) && totalRecords > 0) {
    campusData = mergeCampusBreakdown(buildLocalCampusBreakdown());
  }
  const showCampusBreakdown = canAccessAllOrganizations() && !selectedHeadOrganizationId;

  if (showCampusBreakdown) {
    const groupedSummary = campusData.map((item) => ({ name: item.name, count: item.count }));
    console.debug("[Analytics][All Campus] totalRecords:", totalRecords, "groupedCampus:", groupedSummary);
  }

  if (showCampusBreakdown) {
    if (analyticsStatusKicker) analyticsStatusKicker.textContent = "Records Distribution";
    if (analyticsStatusTitle) analyticsStatusTitle.textContent = "By Campus & College";
    if (analyticsStatusPill) analyticsStatusPill.textContent = "Organization breakdown";
    const campusDistributionRows = campusData.filter((row) => !isAlangilanCampusOrganization(row));
    renderAnalyticsCampusChart(analyticsStatusChart, campusDistributionRows);
  } else {
    if (analyticsStatusKicker) analyticsStatusKicker.textContent = "Process Health";
    if (analyticsStatusTitle) analyticsStatusTitle.textContent = "Open vs Completed";
    if (analyticsStatusPill) analyticsStatusPill.textContent = "Case status";
    renderAnalyticsDonutChart(analyticsStatusChart, [
      { label: "Completed", value: completedRecords, color: "#0f766e" },
      { label: "Pending", value: pendingRecords, color: "#a41321" },
    ]);
  }

  if (analyticsCollegeTopOffenseCard && analyticsCollegeTopOffenseList) {
    const campusRows = Array.isArray(analytics.campusTopOffense) && analytics.campusTopOffense.length
      ? analytics.campusTopOffense
      : buildLocalCampusTopOffenseByOrganization();
    const collegeRows = Array.isArray(analytics.collegeTopOffense) && analytics.collegeTopOffense.length
      ? analytics.collegeTopOffense
      : buildLocalCollegeTopOffenseByOrganization();

    if (showCampusBreakdown && (campusRows.length || collegeRows.length)) {
      analyticsCollegeTopOffenseCard.hidden = false;
      if (analyticsCampusTopOffenseList) {
        analyticsCampusTopOffenseList.innerHTML = campusRows
          .sort((a, b) => {
            const orderDiff = getCampusDisplayOrder(a.name) - getCampusDisplayOrder(b.name);
            if (orderDiff !== 0) return orderDiff;
            return String(a.name || "").localeCompare(String(b.name || ""));
          })
          .map((row) => `
            <div class="analytics-college-offense-row">
              <div class="analytics-college-offense-org">
                <strong>${escapeHtml(row.name || "--")}</strong>
                <span>${escapeHtml(String(row.type || "campus").toUpperCase())}</span>
              </div>
              <div class="analytics-college-offense-main">
                <span class="analytics-college-offense-name">${escapeHtml(row.topOffense || "No offense record yet")}</span>
                <span class="analytics-college-offense-meta">${row.topOffenseCount || 0} count</span>
              </div>
            </div>
          `)
          .join("");
      }

      analyticsCollegeTopOffenseList.innerHTML = collegeRows
        .sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")))
        .map((row) => `
          <div class="analytics-college-offense-row">
            <div class="analytics-college-offense-org">
              <strong>${escapeHtml(row.name || "--")}</strong>
              <span>${escapeHtml(String(row.type || "college").toUpperCase())}</span>
            </div>
            <div class="analytics-college-offense-main">
              <span class="analytics-college-offense-name">${escapeHtml(row.topOffense || "No offense record yet")}</span>
              <span class="analytics-college-offense-meta">${row.topOffenseCount || 0} count</span>
            </div>
          </div>
        `)
        .join("");
    } else {
      analyticsCollegeTopOffenseCard.hidden = true;
      if (analyticsCampusTopOffenseList) analyticsCampusTopOffenseList.innerHTML = "";
      analyticsCollegeTopOffenseList.innerHTML = "";
    }
  }
}

function getRecordDetail(moduleKey, record) {
  if (moduleKey === "minor" || moduleKey === "major") return String(record.offense || "").trim();
  if (moduleKey === "goodmoral") {
    const purpose = String(record.purpose || "").trim();
    return record.has_minor_offense ? `${purpose} (offense on record)` : purpose;
  }
  if (moduleKey === "leaveofabsence") return String(record.semester_period_covered || "").trim();
  return String(record.reason || "").trim();
}

function buildRecentDashboardItems(limit = 10) {
  return ANALYTICS_MODULES.flatMap((module) =>
    getModuleRecords(module.key).map((record) => ({
      moduleKey: module.key,
      type: module.label,
      color: module.color,
      date: normalizeDateValue(record),
      name: record.name_of_student || record.name || "",
      srCode: record.sr_code || "",
      record,
    }))
  )
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return String(b.record.created_at || "").localeCompare(String(a.record.created_at || ""));
    })
    .slice(0, limit);
}

function renderModuleBadge(label, color) {
  return `<span class="module-badge" style="--module-color: ${color}">${escapeHtml(label)}</span>`;
}

function renderDashboardActivity() {
  if (!dashboardActivityBody) return;
  const items = buildRecentDashboardItems();
  dashboardActivityBody.innerHTML = "";

  if (!items.length) {
    const row = document.createElement("tr");
    row.innerHTML = `<td colspan="5" class="table-state">No entries for this period yet.</td>`;
    dashboardActivityBody.appendChild(row);
    return;
  }

  items.forEach((item) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${escapeHtml(formatDate(item.date))}</td>
      <td>${renderModuleBadge(item.type, item.color)}</td>
      <td>${escapeHtml(item.name)}</td>
      <td>${escapeHtml(item.srCode)}</td>
      <td>${escapeHtml(getRecordDetail(item.moduleKey, item.record))}</td>
    `;
    dashboardActivityBody.appendChild(row);
  });
}

function renderDashboardModuleList() {
  const container = document.querySelector("#dashboard-module-list");
  if (!container) return;
  const rows = ANALYTICS_MODULES.map((module) => ({ ...module, count: getModuleRecords(module.key).length }));
  const max = Math.max(1, ...rows.map((row) => row.count));
  container.innerHTML = rows
    .map(
      (row) => `
        <button type="button" class="module-row" data-open-tab="${row.key}" style="--module-color: ${row.color}">
          <span class="module-row-label"><span class="module-dot" aria-hidden="true"></span>${escapeHtml(row.label)}</span>
          <span class="module-row-bar" aria-hidden="true"><span style="width: ${Math.round((row.count / max) * 100)}%"></span></span>
          <strong class="module-row-count">${row.count}</strong>
        </button>
      `
    )
    .join("");
}

function getDaysSince(value) {
  const date = toSafeDate(value);
  if (!date) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  return Math.max(0, Math.round((today - date) / 86400000));
}

function renderDashboardAttention() {
  const container = document.querySelector("#dashboard-attention-list");
  if (!container) return;
  const pending = [
    ...minorRecords.map((record) => ({ record, moduleKey: "minor" })),
    ...majorRecords.map((record) => ({ record, moduleKey: "major" })),
  ]
    .filter(({ moduleKey, record }) => !isRecordCompleted(moduleKey, record))
    .sort((a, b) => (normalizeDateValue(a.record) > normalizeDateValue(b.record) ? 1 : -1));

  if (!pending.length) {
    container.innerHTML = `<p class="attention-empty">Every offense case this period has a sanction.</p>`;
    return;
  }

  const shown = pending.slice(0, 5);
  container.innerHTML =
    shown
      .map(({ record, moduleKey }) => {
        const module = ANALYTICS_MODULES.find((item) => item.key === moduleKey);
        const days = getDaysSince(normalizeDateValue(record));
        const age = days === null ? "" : days === 0 ? "Today" : `${days} day${days === 1 ? "" : "s"} ago`;
        return `
          <button type="button" class="attention-row" data-open-tab="${moduleKey}">
            <span class="attention-main">
              <strong>${escapeHtml(record.name_of_student || "Unnamed student")}</strong>
              <span>${escapeHtml(record.offense || "No offense entered")}</span>
            </span>
            <span class="attention-meta">
              ${renderModuleBadge(module?.label || "", module?.color || "#64748b")}
              <small>${escapeHtml(age)}</small>
            </span>
          </button>
        `;
      })
      .join("") +
    (pending.length > shown.length
      ? `<p class="attention-more">and ${pending.length - shown.length} more pending case${pending.length - shown.length === 1 ? "" : "s"}</p>`
      : "");
}

function updateDashboardCounters() {
  if (kpiMinor) kpiMinor.textContent = minorRecords.length;
  if (kpiMajor) kpiMajor.textContent = majorRecords.length;
  if (kpiUniform) kpiUniform.textContent = uniformRecords.length;
  if (kpiGatepass) kpiGatepass.textContent = gatepassRecords.length;
  if (kpiGoodmoral) kpiGoodmoral.textContent = goodmoralRecords.length;
  if (kpiGoodmoralFlagged) {
    kpiGoodmoralFlagged.textContent = goodmoralRecords.filter((row) => row.has_minor_offense).length;
  }
  renderDashboardActivity();
  renderDashboardModuleList();
  renderDashboardAttention();
  renderAnalyticsModule();
  loadDashboard();
}

function flagGoodMoralFromMinor() {
  if (!goodmoralRecords.length) return;
  const codeSet = new Set(
    [...goodmoralTagMinorRecords, ...goodmoralTagMajorRecords].map((row) => String(row.sr_code || "").trim().toLowerCase())
  );
  goodmoralRecords = goodmoralRecords.map((row) => ({
    ...row,
    has_minor_offense: codeSet.has(String(row.sr_code || "").trim().toLowerCase()) ? 1 : 0,
  }));
}

function normalizeGoodMoralStudentKey(value) {
  return String(value || "").trim().toLowerCase();
}

function getGoodMoralOffenseMatches(srCode) {
  const normalizedSrCode = normalizeGoodMoralStudentKey(srCode);
  const minorTagRecords = goodmoralTagMinorRecords.length ? goodmoralTagMinorRecords : minorRecords;
  const majorTagRecords = goodmoralTagMajorRecords.length ? goodmoralTagMajorRecords : majorRecords;
  const sortNewestFirst = (left, right) => {
    const leftDate = new Date(left.date_of_complaint || left.date || 0).getTime();
    const rightDate = new Date(right.date_of_complaint || right.date || 0).getTime();
    return rightDate - leftDate;
  };

  const minorMatches = minorTagRecords
    .filter((record) => normalizeGoodMoralStudentKey(record.sr_code) === normalizedSrCode)
    .sort(sortNewestFirst);
  const majorMatches = majorTagRecords
    .filter((record) => normalizeGoodMoralStudentKey(record.sr_code) === normalizedSrCode)
    .sort(sortNewestFirst);

  return {
    srCode: normalizedSrCode,
    minorMatches,
    majorMatches,
    minorCount: minorMatches.length,
    majorCount: majorMatches.length,
    totalCount: minorMatches.length + majorMatches.length,
  };
}

function buildGoodMoralOffenseBadges(record) {
  const summary = getGoodMoralOffenseMatches(record.sr_code);
  const studentLabel = escapeHtml(record.name || record.name_of_student || "Student");
  const srCodeLabel = escapeHtml(record.sr_code || "");
  const badges = [];

  if (summary.minorCount > 0) {
    badges.push(`
      <button type="button" class="tag tag-alert goodmoral-offense-tag" data-goodmoral-offense-view="minor" data-goodmoral-offense-id="${escapeHtml(String(record.id || ""))}" aria-label="View ${summary.minorCount} minor offense record${summary.minorCount === 1 ? "" : "s"} for ${studentLabel} ${srCodeLabel}">
        ${summary.minorCount} Minor Offense${summary.minorCount === 1 ? "" : "s"}
      </button>
    `);
  }

  if (summary.majorCount > 0) {
    badges.push(`
      <button type="button" class="tag tag-alert goodmoral-offense-tag" data-goodmoral-offense-view="major" data-goodmoral-offense-id="${escapeHtml(String(record.id || ""))}" aria-label="View ${summary.majorCount} major offense record${summary.majorCount === 1 ? "" : "s"} for ${studentLabel} ${srCodeLabel}">
        ${summary.majorCount} Major Offense${summary.majorCount === 1 ? "" : "s"}
      </button>
    `);
  }

  return badges.join(" ");
}

function buildGoodMoralOffenseRecordCard(record, offenseLabel) {
  const dateValue = formatDate(record.date_of_complaint || record.date || record.created_at);
  const detail = [record.offense, record.sanction].filter((value) => String(value || "").trim()).join(" • ");
  return `
    <div class="analytics-insight-record-item">
      <div>
        <strong>${escapeHtml(record.name_of_student || record.name || "Unnamed Student")}</strong>
        <span>${escapeHtml(offenseLabel)} • ${escapeHtml(dateValue)}</span>
        <small>${escapeHtml(detail || "No offense details provided")}</small>
      </div>
      <small>${escapeHtml(record.sr_code || "")}</small>
    </div>
  `;
}

function closeGoodMoralOffenseModal() {
  if (!goodmoralOffenseModal) return;
  goodmoralOffenseModal.hidden = true;
  pendingGoodmoralSubmission = null;
  goodmoralOffenseModalBody.innerHTML = "";
  goodmoralOffenseModalSubtitle.textContent = "";
  if (goodmoralOffenseModalActions) {
    goodmoralOffenseModalActions.hidden = false;
  }
}

function openGoodMoralOffenseModal({ record, mode, offenseType, confirmText }) {
  if (!goodmoralOffenseModal || !goodmoralOffenseModalTitle || !goodmoralOffenseModalBody || !record) return;

  const summary = getGoodMoralOffenseMatches(record.sr_code);
  const studentName = record.name || record.name_of_student || "Student";
  const srCode = record.sr_code || "";
  const offenseLabel = offenseType === "minor" ? "Minor Offenses" : offenseType === "major" ? "Major Offenses" : "Offense Records";

  goodmoralOffenseModal.hidden = false;
  goodmoralOffenseModalTitle.textContent = mode === "confirm" ? "Are you sure?" : offenseLabel;
  goodmoralOffenseModalSubtitle.textContent = `${studentName}${srCode ? ` • ${srCode}` : ""}`;

  if (mode === "confirm") {
    const minorSection = summary.minorCount
      ? `
        <div class="goodmoral-offense-section">
          <div class="goodmoral-offense-section-header">
            <span class="goodmoral-offense-badge goodmoral-offense-badge-minor">${summary.minorCount}</span>
            <h4>Minor Offense${summary.minorCount === 1 ? "" : "s"}</h4>
          </div>
          <div class="goodmoral-offense-section-records">
            ${summary.minorMatches.map((item) => buildGoodMoralOffenseRecordCard(item, "Minor Offense")).join("")}
          </div>
        </div>
      `
      : `
        <div class="goodmoral-offense-section">
          <div class="goodmoral-offense-section-empty">
            <span class="goodmoral-offense-empty-icon">—</span>
            <span class="goodmoral-offense-empty-text">No Minor Offenses</span>
          </div>
        </div>
      `;

    const majorSection = summary.majorCount
      ? `
        <div class="goodmoral-offense-section">
          <div class="goodmoral-offense-section-header">
            <span class="goodmoral-offense-badge goodmoral-offense-badge-major">${summary.majorCount}</span>
            <h4>Major Offense${summary.majorCount === 1 ? "" : "s"}</h4>
          </div>
          <div class="goodmoral-offense-section-records">
            ${summary.majorMatches.map((item) => buildGoodMoralOffenseRecordCard(item, "Major Offense")).join("")}
          </div>
        </div>
      `
      : `
        <div class="goodmoral-offense-section">
          <div class="goodmoral-offense-section-empty">
            <span class="goodmoral-offense-empty-icon">—</span>
            <span class="goodmoral-offense-empty-text">No Major Offenses</span>
          </div>
        </div>
      `;

    goodmoralOffenseModalBody.innerHTML = `
      ${minorSection}
      ${majorSection}
    `;
    if (goodmoralOffenseModalActions) {
      goodmoralOffenseModalActions.hidden = false;
    }
    if (goodmoralOffenseConfirmBtn) {
      goodmoralOffenseConfirmBtn.textContent = confirmText || "Save Record";
    }
    return;
  }

  const filteredRecords = offenseType === "major" ? summary.majorMatches : summary.minorMatches;
  const filteredLabel = offenseType === "major" ? "Major Offense" : "Minor Offense";
  const badgeClass = offenseType === "major" ? "goodmoral-offense-badge-major" : "goodmoral-offense-badge-minor";
  
  goodmoralOffenseModalBody.innerHTML = `
    <div class="goodmoral-offense-section">
      <div class="goodmoral-offense-section-header">
        <span class="goodmoral-offense-badge ${badgeClass}">${filteredRecords.length}</span>
        <h4>${filteredLabel}${filteredRecords.length === 1 ? "" : "s"}</h4>
      </div>
      <div class="goodmoral-offense-section-records">
        ${filteredRecords.length
          ? filteredRecords.map((item) => buildGoodMoralOffenseRecordCard(item, filteredLabel)).join("")
          : `<div class="goodmoral-offense-section-empty"><span class="goodmoral-offense-empty-icon">—</span><span class="goodmoral-offense-empty-text">No matching ${filteredLabel.toLowerCase()} records</span></div>`}
      </div>
    </div>
  `;

  if (goodmoralOffenseModalActions) {
    goodmoralOffenseModalActions.hidden = true;
  }
}

async function saveGoodMoralRecord(payload, editId) {
  try {
    if (editId) await updateRow(TABLES.goodmoral, editId, payload);
    else await createRow(TABLES.goodmoral, payload);

    setFormEditState(goodmoralForm, false);
    setFormStatus(goodmoralStatus, editId ? "Record updated." : "Record saved.", "success");
      toast(editId ? "Record updated." : "Record saved.", { type: "success" });
    await loadGoodmoralRecords();
    await loadDashboard();
  } catch (error) {
    setFormStatus(goodmoralStatus, error.message || "Something went wrong. Please try again.", "error");
  }
}

async function openPrintView() {
  const table = document.querySelector("#minor .table-wrap table");

  if (!table) return;
  
  const { year, semester } = getAcademicPeriod();

  const printWindow = window.open("", "_blank", "width=980,height=720");
  if (!printWindow) return;

  await writePrintDocument(printWindow, `
    <!doctype html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>Minor Offense Logsheet</title>
        <style>
          @page { size: landscape; margin: 0.5in; }
          body { font-family: "Times New Roman", serif; color: #111; padding: 24px; position: relative; }
          .header-container { margin-bottom: 20px; border-bottom: 2px solid #111; padding-bottom: 10px; text-align: center; position: relative; min-height: 80px; }
          .header-logo { position: absolute; left: 120px; top: 12px; width: 80px; height: 80px; object-fit: contain; }
          .header-text { margin: 0 auto; }
          .header-text h1 { margin: 0; font-size: 14px; font-weight: normal; }
          .header-text h2 { margin: 2px 0; font-size: 16px; font-weight: bold; color: #c00; }
          .header-text h3 { margin: 2px 0; font-size: 13px; font-weight: bold; }
          .header-text h4 { margin: 2px 0; font-size: 13px; font-weight: normal; }
          .log-title { text-align: center; margin: 20px 0; }
          .log-title h2 { margin: 0; font-size: 20px; font-weight: bold; letter-spacing: 2px; text-transform: uppercase; }
          .log-title h3 { margin: 4px 0 0; font-size: 16px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase; }
          table { width: 100%; border-collapse: collapse; font-size: 11px; }
          th, td { border: 1px solid #111; padding: 6px; text-align: center; }
          th { background: #f5f5f5; font-weight: bold; }
          thead tr:first-child th { text-transform: uppercase; }
          thead tr:first-child th:last-child { display: none; }
          tbody tr td:last-child { display: none; }
        </style>
      </head>
      <body>
        <div class="header-container">
          <img src="${getAssetUrl("assets/logo.png")}" alt="BSU Logo" class="header-logo" />
          <div class="header-text">
            <h1>Republic of the Philippines</h1>
            <h2>Batangas State University</h2>
            <h3>The National Engineering University</h3>
            <h4>Alangilan Campus</h4>
            <h3>OFFICE OF STUDENT DISCIPLINE</h3>
            <h4>${semester} AY ${year}</h4>
          </div>
        </div>
        <div class="log-title">
          <h2>LOGSHEET</h2>
          <h3>MINOR OFFENSES</h3>
        </div>
        ${table.outerHTML}
      </body>
    </html>
  `);
}

async function openMajorPrintView() {
  const table = document.querySelector("#major .table-wrap table");
  const title = document.querySelector("#major .log-title");

  if (!table || !title) return;
  
  const { year, semester } = getAcademicPeriod();

  const printWindow = window.open("", "_blank", "width=980,height=720");
  if (!printWindow) return;

  await writePrintDocument(printWindow, `
    <!doctype html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>Major Offense Logsheet</title>
        <style>
          @page { size: landscape; margin: 0.5in; }
          body { font-family: "Times New Roman", serif; color: #111; padding: 24px; position: relative; }
          .header-container { margin-bottom: 20px; border-bottom: 2px solid #111; padding-bottom: 10px; text-align: center; position: relative; min-height: 80px; }
          .header-logo { position: absolute; left: 120px; top: 12px; width: 80px; height: 80px; object-fit: contain; }
          .header-text { margin: 0 auto; }
          .header-text h1 { margin: 0; font-size: 14px; font-weight: normal; }
          .header-text h2 { margin: 2px 0; font-size: 16px; font-weight: bold; color: #c00; }
          .header-text h3 { margin: 2px 0; font-size: 13px; font-weight: bold; }
          .header-text h4 { margin: 2px 0; font-size: 13px; font-weight: normal; }
          .log-title { text-align: center; margin: 20px 0; }
          .log-title h2 { margin: 0; font-size: 20px; font-weight: bold; letter-spacing: 2px; text-transform: uppercase; }
          .log-title h3 { margin: 4px 0 0; font-size: 16px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase; }
          table { width: 100%; border-collapse: collapse; font-size: 11px; }
          th, td { border: 1px solid #111; padding: 6px; text-align: center; }
          th { background: #f5f5f5; font-weight: bold; }
          thead tr:first-child th { text-transform: uppercase; }
          thead tr:first-child th:last-child { display: none; }
          tbody tr td:last-child { display: none; }
        </style>
      </head>
      <body>
        <div class="header-container">
          <img src="${getAssetUrl("assets/logo.png")}" alt="BSU Logo" class="header-logo" />
          <div class="header-text">
            <h1>Republic of the Philippines</h1>
            <h2>Batangas State University</h2>
            <h3>The National Engineering University</h3>
            <h4>Alangilan Campus</h4>
            <h3>OFFICE OF STUDENT DISCIPLINE</h3>
            <h4>${semester} AY ${year}</h4>
          </div>
        </div>
        ${title.outerHTML}
        ${table.outerHTML}
      </body>
    </html>
  `);
}

async function openUniformPrintView() {
  const table = document.querySelector("#uniform .table-wrap table");
  const title = document.querySelector("#uniform .log-title");

  if (!table || !title) return;
  
  const { year, semester } = getAcademicPeriod();

  const printWindow = window.open("", "_blank", "width=980,height=720");
  if (!printWindow) return;

  await writePrintDocument(printWindow, `
    <!doctype html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>Non-Wearing Uniform Logsheet</title>
        <style>
          @page { size: landscape; margin: 0.5in; }
          body { font-family: "Times New Roman", serif; color: #111; padding: 24px; position: relative; }
          .header-container { margin-bottom: 20px; border-bottom: 2px solid #111; padding-bottom: 10px; text-align: center; position: relative; min-height: 80px; }
          .header-logo { position: absolute; left: 120px; top: 12px; width: 80px; height: 80px; object-fit: contain; }
          .header-text { margin: 0 auto; }
          .header-text h1 { margin: 0; font-size: 14px; font-weight: normal; }
          .header-text h2 { margin: 2px 0; font-size: 16px; font-weight: bold; color: #c00; }
          .header-text h3 { margin: 2px 0; font-size: 13px; font-weight: bold; }
          .header-text h4 { margin: 2px 0; font-size: 13px; font-weight: normal; }
          .log-title { text-align: center; margin: 20px 0; }
          .log-title h2 { margin: 0; font-size: 20px; font-weight: bold; letter-spacing: 2px; text-transform: uppercase; }
          .log-title h3 { margin: 4px 0 0; font-size: 16px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase; }
          table { width: 100%; border-collapse: collapse; font-size: 11px; }
          th, td { border: 1px solid #111; padding: 6px; text-align: center; }
          th { background: #f5f5f5; font-weight: bold; }
          thead tr:first-child th { text-transform: uppercase; }
          thead tr:first-child th:last-child { display: none; }
          tbody tr td:last-child { display: none; }
        </style>
      </head>
      <body>
        <div class="header-container">
          <img src="${getAssetUrl("assets/logo.png")}" alt="BSU Logo" class="header-logo" />
          <div class="header-text">
            <h1>Republic of the Philippines</h1>
            <h2>Batangas State University</h2>
            <h3>The National Engineering University</h3>
            <h4>Alangilan Campus</h4>
            <h3>OFFICE OF STUDENT DISCIPLINE</h3>
            <h4>${semester} AY ${year}</h4>
          </div>
        </div>
        ${title.outerHTML}
        ${table.outerHTML}
      </body>
    </html>
  `);
}

async function openGatepassPrintView() {
  const table = document.querySelector("#gatepass .table-wrap table");
  const title = document.querySelector("#gatepass .log-title");

  if (!table || !title) return;
  
  const { year, semester } = getAcademicPeriod();

  const printWindow = window.open("", "_blank", "width=980,height=720");
  if (!printWindow) return;

  await writePrintDocument(printWindow, `
    <!doctype html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>Gatepass Logsheet</title>
        <style>
          @page { size: landscape; margin: 0.5in; }
          body { font-family: "Times New Roman", serif; color: #111; padding: 24px; position: relative; }
          .header-container { margin-bottom: 20px; border-bottom: 2px solid #111; padding-bottom: 10px; text-align: center; position: relative; min-height: 80px; }
          .header-logo { position: absolute; left: 120px; top: 12px; width: 80px; height: 80px; object-fit: contain; }
          .header-text { margin: 0 auto; }
          .header-text h1 { margin: 0; font-size: 14px; font-weight: normal; }
          .header-text h2 { margin: 2px 0; font-size: 16px; font-weight: bold; color: #c00; }
          .header-text h3 { margin: 2px 0; font-size: 13px; font-weight: bold; }
          .header-text h4 { margin: 2px 0; font-size: 13px; font-weight: normal; }
          .log-title { text-align: center; margin: 20px 0; }
          .log-title h2 { margin: 0; font-size: 20px; font-weight: bold; letter-spacing: 2px; text-transform: uppercase; }
          .log-title h3 { margin: 4px 0 0; font-size: 16px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase; }
          table { width: 100%; border-collapse: collapse; font-size: 11px; }
          th, td { border: 1px solid #111; padding: 6px; text-align: center; }
          th { background: #f5f5f5; font-weight: bold; }
          thead tr:first-child th { text-transform: uppercase; }
          thead tr:first-child th:last-child { display: none; }
          tbody tr td:last-child { display: none; }
        </style>
      </head>
      <body>
        <div class="header-container">
          <img src="${getAssetUrl("assets/logo.png")}" alt="BSU Logo" class="header-logo" />
          <div class="header-text">
            <h1>Republic of the Philippines</h1>
            <h2>Batangas State University</h2>
            <h3>The National Engineering University</h3>
            <h4>Alangilan Campus</h4>
            <h3>OFFICE OF STUDENT DISCIPLINE</h3>
            <h4>${semester} AY ${year}</h4>
          </div>
        </div>
        ${title.outerHTML}
        ${table.outerHTML}
      </body>
    </html>
  `);
}

async function openGoodmoralPrintView() {
  const table = document.querySelector("#goodmoral .table-wrap table");
  const title = document.querySelector("#goodmoral .log-title");

  if (!table || !title) return;
  
  const { year, semester } = getAcademicPeriod();

  const printWindow = window.open("", "_blank", "width=980,height=720");
  if (!printWindow) return;

  await writePrintDocument(printWindow, `
    <!doctype html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>Good Moral Verification Logsheet</title>
        <style>
          @page { size: landscape; margin: 0.5in; }
          body { font-family: "Times New Roman", serif; color: #111; padding: 24px; position: relative; }
          .header-container { margin-bottom: 20px; border-bottom: 2px solid #111; padding-bottom: 10px; text-align: center; position: relative; min-height: 80px; }
          .header-logo { position: absolute; left: 120px; top: 12px; width: 80px; height: 80px; object-fit: contain; }
          .header-text { margin: 0 auto; }
          .header-text h1 { margin: 0; font-size: 14px; font-weight: normal; }
          .header-text h2 { margin: 2px 0; font-size: 16px; font-weight: bold; color: #c00; }
          .header-text h3 { margin: 2px 0; font-size: 13px; font-weight: bold; }
          .header-text h4 { margin: 2px 0; font-size: 13px; font-weight: normal; }
          .log-title { text-align: center; margin: 20px 0; }
          .log-title h2 { margin: 0; font-size: 20px; font-weight: bold; letter-spacing: 2px; text-transform: uppercase; }
          .log-title h3 { margin: 4px 0 0; font-size: 16px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase; }
          table { width: 100%; border-collapse: collapse; font-size: 11px; }
          th, td { border: 1px solid #111; padding: 6px; text-align: center; }
          th { background: #f5f5f5; font-weight: bold; }
          thead tr:first-child th { text-transform: uppercase; }
          thead tr:first-child th:last-child { display: none; }
          tbody tr td:last-child { display: none; }
        </style>
      </head>
      <body>
        <div class="header-container">
          <img src="${getAssetUrl("assets/logo.png")}" alt="BSU Logo" class="header-logo" />
          <div class="header-text">
            <h1>Republic of the Philippines</h1>
            <h2>Batangas State University</h2>
            <h3>The National Engineering University</h3>
            <h4>Alangilan Campus</h4>
            <h3>OFFICE OF STUDENT DISCIPLINE</h3>
            <h4>${semester} AY ${year}</h4>
          </div>
        </div>
        ${title.outerHTML}
        ${table.outerHTML}
      </body>
    </html>
  `);
}

async function openIdreplacementPrintView() {
  const table = document.querySelector("#idreplacement .table-wrap table");
  const title = document.querySelector("#idreplacement .log-title");

  if (!table || !title) return;
  
  const { year, semester } = getAcademicPeriod();

  const printWindow = window.open("", "_blank", "width=980,height=720");
  if (!printWindow) return;

  await writePrintDocument(printWindow, `
    <!doctype html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>ID Replacement Logsheet</title>
        <style>
          @page { size: landscape; margin: 0.5in; }
          body { font-family: "Times New Roman", serif; color: #111; padding: 24px; position: relative; }
          .header-container { margin-bottom: 20px; border-bottom: 2px solid #111; padding-bottom: 10px; text-align: center; position: relative; min-height: 80px; }
          .header-logo { position: absolute; left: 120px; top: 12px; width: 80px; height: 80px; object-fit: contain; }
          .header-text { margin: 0 auto; }
          .header-text h1 { margin: 0; font-size: 14px; font-weight: normal; }
          .header-text h2 { margin: 2px 0; font-size: 16px; font-weight: bold; color: #c00; }
          .header-text h3 { margin: 2px 0; font-size: 13px; font-weight: bold; }
          .header-text h4 { margin: 2px 0; font-size: 13px; font-weight: normal; }
          .log-title { text-align: center; margin: 20px 0; }
          .log-title h2 { margin: 0; font-size: 20px; font-weight: bold; letter-spacing: 2px; text-transform: uppercase; }
          .log-title h3 { margin: 4px 0 0; font-size: 16px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase; }
          table { width: 100%; border-collapse: collapse; font-size: 11px; }
          th, td { border: 1px solid #111; padding: 6px; text-align: center; }
          th { background: #f5f5f5; font-weight: bold; }
          thead tr:first-child th { text-transform: uppercase; }
          thead tr:first-child th:last-child { display: none; }
          tbody tr td:last-child { display: none; }
        </style>
      </head>
      <body>
        <div class="header-container">
          <img src="${getAssetUrl("assets/logo.png")}" alt="BSU Logo" class="header-logo" />
          <div class="header-text">
            <h1>Republic of the Philippines</h1>
            <h2>Batangas State University</h2>
            <h3>The National Engineering University</h3>
            <h4>Alangilan Campus</h4>
            <h3>OFFICE OF STUDENT DISCIPLINE</h3>
            <h4>${semester} AY ${year}</h4>
          </div>
        </div>
        ${title.outerHTML}
        ${table.outerHTML}
      </body>
    </html>
  `);
}

async function openLeaveofabsencePrintView() {
  const table = document.querySelector("#leaveofabsence .table-wrap table");
  const title = document.querySelector("#leaveofabsence .log-title");

  if (!table || !title) return;
  
  const { year, semester } = getAcademicPeriod();

  const printWindow = window.open("", "_blank", "width=980,height=720");
  if (!printWindow) return;

  await writePrintDocument(printWindow, `
    <!doctype html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>Leave of Absence Logsheet</title>
        <style>
          @page { size: landscape; margin: 0.5in; }
          body { font-family: "Times New Roman", serif; color: #111; padding: 24px; position: relative; }
          .header-container { margin-bottom: 20px; border-bottom: 2px solid #111; padding-bottom: 10px; text-align: center; position: relative; min-height: 80px; }
          .header-logo { position: absolute; left: 120px; top: 12px; width: 80px; height: 80px; object-fit: contain; }
          .header-text { margin: 0 auto; }
          .header-text h1 { margin: 0; font-size: 14px; font-weight: normal; }
          .header-text h2 { margin: 2px 0; font-size: 16px; font-weight: bold; color: #c00; }
          .header-text h3 { margin: 2px 0; font-size: 13px; font-weight: bold; }
          .header-text h4 { margin: 2px 0; font-size: 13px; font-weight: normal; }
          .log-title { text-align: center; margin: 20px 0; }
          .log-title h2 { margin: 0; font-size: 20px; font-weight: bold; letter-spacing: 2px; text-transform: uppercase; }
          .log-title h3 { margin: 4px 0 0; font-size: 16px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase; }
          table { width: 100%; border-collapse: collapse; font-size: 11px; }
          th, td { border: 1px solid #111; padding: 6px; text-align: center; }
          th { background: #f5f5f5; font-weight: bold; }
          thead tr:first-child th { text-transform: uppercase; }
          thead tr:first-child th:last-child { display: none; }
          tbody tr td:last-child { display: none; }
        </style>
      </head>
      <body>
        <div class="header-container">
          <img src="${getAssetUrl("assets/logo.png")}" alt="BSU Logo" class="header-logo" />
          <div class="header-text">
            <h1>Republic of the Philippines</h1>
            <h2>Batangas State University</h2>
            <h3>The National Engineering University</h3>
            <h4>Alangilan Campus</h4>
            <h3>OFFICE OF STUDENT DISCIPLINE</h3>
            <h4>${semester} AY ${year}</h4>
          </div>
        </div>
        ${title.outerHTML}
        ${table.outerHTML}
      </body>
    </html>
  `);
}

const archiveConfig = {
  "minor-offenses": {
    headers: [
      "id",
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
      "created_at",
    ],
    getRows: () => minorRecords,
    fileName: "minor-offenses-archive.csv",
  },
  "major-offenses": {
    headers: [
      "id",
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
      "created_at",
    ],
    getRows: () => majorRecords,
    fileName: "major-offenses-archive.csv",
  },
  "non-wearing-uniform": {
    headers: [
      "id",
      "date",
      "time_in",
      "time_out",
      "name",
      "sr_code",
      "course",
      "sex",
      "reason",
      "created_at",
    ],
    getRows: () => uniformRecords,
    fileName: "non-wearing-uniform-archive.csv",
  },
  gatepass: {
    headers: [
      "id",
      "date",
      "time_in",
      "time_out",
      "name",
      "sr_code",
      "course",
      "sex",
      "reason",
      "created_at",
    ],
    getRows: () => gatepassRecords,
    fileName: "gatepass-archive.csv",
  },
  "good-moral": {
    headers: [
      "id",
      "date",
      "time_in",
      "time_out",
      "name",
      "sr_code",
      "course",
      "sex",
      "purpose",
      "created_at",
    ],
    getRows: () => goodmoralRecords,
    fileName: "good-moral-archive.csv",
  },
};

function exportArchiveCsv(type) {
  const config = archiveConfig[type];
  if (!config) return;
  const rows = config.getRows() || [];
  const csv = buildCsv(config.headers, rows);
  downloadCsv(config.fileName, csv);
}

function renderRows(records) {
  tableBody.innerHTML = "";
  if (!records.length) {
    const row = document.createElement("tr");
    row.innerHTML = `<td colspan="12" class="table-state">${escapeHtml(getEmptyStateMessage(tableBody))}</td>`;
    tableBody.appendChild(row);
    return;
  }

  records.forEach((record) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${escapeHtml(formatDate(record.date_of_complaint))}</td>
      <td>${escapeHtml(record.name_of_student)}</td>
      <td>${escapeHtml(record.sr_code)}</td>
      <td>${escapeHtml(record.year_program)}</td>
      <td>${escapeHtml(record.contact_number)}</td>
      <td>${escapeHtml(record.complainant)}</td>
      <td>${record.sex === "M" ? "✔" : ""}</td>
      <td>${record.sex === "F" ? "✔" : ""}</td>
      <td>${escapeHtml(record.offense)}</td>
      <td>${escapeHtml(record.sanction)}</td>
      <td>${escapeHtml(formatDate(record.date_of_suspension))}</td>
      <td>${renderRecordActions(record.id)}</td>
    `;
    tableBody.appendChild(row);
  });
}

function renderMajorRows(records) {
  majorTableBody.innerHTML = "";
  if (!records.length) {
    const row = document.createElement("tr");
    row.innerHTML = `<td colspan="15" class="table-state">${escapeHtml(getEmptyStateMessage(majorTableBody))}</td>`;
    majorTableBody.appendChild(row);
    return;
  }

  records.forEach((record) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${escapeHtml(formatDate(record.date_of_complaint))}</td>
      <td>${escapeHtml(record.name_of_student)}</td>
      <td>${escapeHtml(record.sr_code)}</td>
      <td>${escapeHtml(record.year_program)}</td>
      <td>${record.sex === "M" ? "✔" : ""}</td>
      <td>${record.sex === "F" ? "✔" : ""}</td>
      <td>${escapeHtml(record.contact_number)}</td>
      <td>${escapeHtml(record.complainant)}</td>
      <td>${escapeHtml(record.written_reply)}</td>
      <td>${escapeHtml(formatDate(record.date_of_hearing))}</td>
      <td>${escapeHtml(record.offense)}</td>
      <td>${escapeHtml(record.sanction)}</td>
      <td>${escapeHtml(formatDate(record.date_of_suspension))}</td>
      <td>${escapeHtml(formatDate(record.date_of_post_counseling))}</td>
      <td>${renderMajorRecordActions(record.id)}</td>
    `;
    majorTableBody.appendChild(row);
  });
}

function renderUniformRows(records) {
  uniformTableBody.innerHTML = "";
  if (!records.length) {
    const row = document.createElement("tr");
    row.innerHTML = `<td colspan="11" class="table-state">${escapeHtml(getEmptyStateMessage(uniformTableBody))}</td>`;
    uniformTableBody.appendChild(row);
    return;
  }

  records.forEach((record, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${escapeHtml(formatDate(record.date))}</td>
      <td>${escapeHtml(record.time_in)}</td>
      <td>${escapeHtml(record.time_out)}</td>
      <td class="col-name">${escapeHtml(record.name)}</td>
      <td>${escapeHtml(record.sr_code)}</td>
      <td>${escapeHtml(record.course)}</td>
      <td>${record.sex === "M" ? "✔" : ""}</td>
      <td>${record.sex === "F" ? "✔" : ""}</td>
      <td>${escapeHtml(record.reason)}</td>
      <td>${renderRecordActions(record.id)}</td>
    `;
    uniformTableBody.appendChild(row);
  });
}

function renderGatepassRows(records) {
  gatepassTableBody.innerHTML = "";
  if (!records.length) {
    const row = document.createElement("tr");
    row.innerHTML = `<td colspan="11" class="table-state">${escapeHtml(getEmptyStateMessage(gatepassTableBody))}</td>`;
    gatepassTableBody.appendChild(row);
    return;
  }

  records.forEach((record, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${escapeHtml(formatDate(record.date))}</td>
      <td>${escapeHtml(record.time_in)}</td>
      <td>${escapeHtml(record.time_out)}</td>
      <td>${escapeHtml(record.name)}</td>
      <td>${escapeHtml(record.sr_code)}</td>
      <td>${escapeHtml(record.course)}</td>
      <td>${record.sex === "M" ? "✔" : ""}</td>
      <td>${record.sex === "F" ? "✔" : ""}</td>
      <td>${escapeHtml(record.reason)}</td>
      <td>${renderRecordActions(record.id)}</td>
    `;
    gatepassTableBody.appendChild(row);
  });
}

function renderGoodmoralRows(records) {
  goodmoralTableBody.innerHTML = "";
  if (!records.length) {
    const row = document.createElement("tr");
    row.innerHTML = `<td colspan="11" class="table-state">${escapeHtml(getEmptyStateMessage(goodmoralTableBody))}</td>`;
    goodmoralTableBody.appendChild(row);
    return;
  }

  records.forEach((record, index) => {
    const offenseBadges = buildGoodMoralOffenseBadges(record);
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${escapeHtml(formatDate(record.date))}</td>
      <td>${escapeHtml(record.time_in)}</td>
      <td>${escapeHtml(record.time_out)}</td>
      <td>${escapeHtml(record.name)}${offenseBadges ? `<span class="goodmoral-offense-tags">${offenseBadges}</span>` : ""}</td>
      <td>${escapeHtml(record.sr_code)}</td>
      <td>${escapeHtml(record.course)}</td>
      <td>${record.sex === "M" ? "✔" : ""}</td>
      <td>${record.sex === "F" ? "✔" : ""}</td>
      <td>${escapeHtml(record.purpose)}</td>
      <td>${renderRecordActions(record.id)}</td>
    `;
    goodmoralTableBody.appendChild(row);
  });
}

if (goodmoralTableBody) {
  goodmoralTableBody.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const offenseButton = target.closest("[data-goodmoral-offense-view]");
    if (!offenseButton) return;

    const recordId = offenseButton.getAttribute("data-goodmoral-offense-id") || "";
    const offenseType = offenseButton.getAttribute("data-goodmoral-offense-view") || "minor";
    const record = goodmoralRecords.find((row) => String(row.id) === recordId) || null;
    if (!record) return;

    openGoodMoralOffenseModal({ record, mode: "view", offenseType });
  });
}

function matchesQuery(record, fields, query) {
  if (!query) return true;
  const haystack = fields.map((field) => String(record[field] || "")).join(" ").toLowerCase();
  return haystack.includes(query.toLowerCase());
}

function withinDateRange(recordDate, from, to) {
  if (!recordDate) return false;
  const dateValue = new Date(recordDate);
  if (Number.isNaN(dateValue.getTime())) return false;
  if (from) {
    const fromDate = new Date(from);
    if (dateValue < fromDate) return false;
  }
  if (to) {
    const toDate = new Date(to);
    if (dateValue > toDate) return false;
  }
  return true;
}

function applyMinorFilters() {
  if (!minorFilter) return;
  const query = minorFilter.querySelector("[data-filter='query']").value.trim();
  const from = minorFilter.querySelector("[data-filter='from']").value;
  const to = minorFilter.querySelector("[data-filter='to']").value;

  const filtered = minorRecords.filter((record) => {
    const inRange = withinDateRange(record.date_of_complaint, from, to);
    const matches = matchesQuery(record, ["name_of_student", "sr_code", "offense", "complainant", "year_program"], query);
    return inRange && matches;
  });
  renderRows(filtered);
  updateResultCount(minorFilter, filtered.length, minorRecords.length);
}

function applyMajorFilters() {
  if (!majorFilter) return;
  const query = majorFilter.querySelector("[data-filter='query']").value.trim();
  const from = majorFilter.querySelector("[data-filter='from']").value;
  const to = majorFilter.querySelector("[data-filter='to']").value;

  const filtered = majorRecords.filter((record) => {
    const inRange = withinDateRange(record.date_of_complaint, from, to);
    const matches = matchesQuery(record, ["name_of_student", "sr_code", "offense", "complainant", "year_program"], query);
    return inRange && matches;
  });
  renderMajorRows(filtered);
  updateResultCount(majorFilter, filtered.length, majorRecords.length);
}

function applyUniformFilters() {
  if (!uniformFilter) return;
  const query = uniformFilter.querySelector("[data-filter='query']").value.trim();
  const from = uniformFilter.querySelector("[data-filter='from']").value;
  const to = uniformFilter.querySelector("[data-filter='to']").value;

  const filtered = uniformRecords.filter((record) => {
    const inRange = withinDateRange(record.date, from, to);
    const matches = matchesQuery(record, ["name", "sr_code", "course", "reason"], query);
    return inRange && matches;
  });
  renderUniformRows(filtered);
  updateResultCount(uniformFilter, filtered.length, uniformRecords.length);
}

function applyGatepassFilters() {
  if (!gatepassFilter) return;
  const query = gatepassFilter.querySelector("[data-filter='query']").value.trim();
  const from = gatepassFilter.querySelector("[data-filter='from']").value;
  const to = gatepassFilter.querySelector("[data-filter='to']").value;

  const filtered = gatepassRecords.filter((record) => {
    const inRange = withinDateRange(record.date, from, to);
    const matches = matchesQuery(record, ["name", "sr_code", "course", "reason"], query);
    return inRange && matches;
  });
  renderGatepassRows(filtered);
  updateResultCount(gatepassFilter, filtered.length, gatepassRecords.length);
}

function applyGoodmoralFilters() {
  if (!goodmoralFilter) return;
  const query = goodmoralFilter.querySelector("[data-filter='query']").value.trim();
  const from = goodmoralFilter.querySelector("[data-filter='from']").value;
  const to = goodmoralFilter.querySelector("[data-filter='to']").value;

  const filtered = goodmoralRecords.filter((record) => {
    const inRange = withinDateRange(record.date, from, to);
    const matches = matchesQuery(record, ["name", "sr_code", "course", "purpose"], query);
    return inRange && matches;
  });
  renderGoodmoralRows(filtered);
  updateResultCount(goodmoralFilter, filtered.length, goodmoralRecords.length);
}

function renderIdreplacementRows(records) {
  idreplacementTableBody.innerHTML = "";
  if (!records.length) {
    const row = document.createElement("tr");
    row.innerHTML = `<td colspan="11" class="table-state">${escapeHtml(getEmptyStateMessage(idreplacementTableBody))}</td>`;
    idreplacementTableBody.appendChild(row);
    return;
  }

  records.forEach((record, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${escapeHtml(formatDate(record.date))}</td>
      <td>${escapeHtml(record.time_in)}</td>
      <td>${escapeHtml(record.time_out)}</td>
      <td>${escapeHtml(record.name)}</td>
      <td>${escapeHtml(record.sr_code)}</td>
      <td>${escapeHtml(record.course)}</td>
      <td>${record.sex === "M" ? "✔" : ""}</td>
      <td>${record.sex === "F" ? "✔" : ""}</td>
      <td>${escapeHtml(record.reason)}</td>
      <td>${renderRecordActions(record.id)}</td>
    `;
    idreplacementTableBody.appendChild(row);
  });
}

function applyIdreplacementFilters() {
  if (!idreplacementFilter) return;
  const query = idreplacementFilter.querySelector("[data-filter='query']").value.trim();
  const from = idreplacementFilter.querySelector("[data-filter='from']").value;
  const to = idreplacementFilter.querySelector("[data-filter='to']").value;

  const filtered = idreplacementRecords.filter((record) => {
    const inRange = withinDateRange(record.date, from, to);
    const matches = matchesQuery(record, ["name", "sr_code", "course", "reason"], query);
    return inRange && matches;
  });
  renderIdreplacementRows(filtered);
  updateResultCount(idreplacementFilter, filtered.length, idreplacementRecords.length);
}

function renderLeaveofabsenceRows(records) {
  leaveofabsenceTableBody.innerHTML = "";
  if (!records.length) {
    const row = document.createElement("tr");
    row.innerHTML = `<td colspan="11" class="table-state">${escapeHtml(getEmptyStateMessage(leaveofabsenceTableBody))}</td>`;
    leaveofabsenceTableBody.appendChild(row);
    return;
  }

  records.forEach((record, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${escapeHtml(formatDate(record.date))}</td>
      <td>${escapeHtml(record.time_in)}</td>
      <td>${escapeHtml(record.time_out)}</td>
      <td>${escapeHtml(record.name)}</td>
      <td>${escapeHtml(record.sr_code)}</td>
      <td>${escapeHtml(record.course)}</td>
      <td>${record.sex === "M" ? "✔" : ""}</td>
      <td>${record.sex === "F" ? "✔" : ""}</td>
      <td>${escapeHtml(record.semester_period_covered)}</td>
      <td>${renderRecordActions(record.id)}</td>
    `;
    leaveofabsenceTableBody.appendChild(row);
  });
}

function applyLeaveofabsenceFilters() {
  if (!leaveofabsenceFilter) return;
  const query = leaveofabsenceFilter.querySelector("[data-filter='query']").value.trim();
  const from = leaveofabsenceFilter.querySelector("[data-filter='from']").value;
  const to = leaveofabsenceFilter.querySelector("[data-filter='to']").value;

  const filtered = leaveofabsenceRecords.filter((record) => {
    const inRange = withinDateRange(record.date, from, to);
    const matches = matchesQuery(record, ["name", "sr_code", "course", "semester_period_covered"], query);
    return inRange && matches;
  });
  renderLeaveofabsenceRows(filtered);
  updateResultCount(leaveofabsenceFilter, filtered.length, leaveofabsenceRecords.length);
}

function setupFilters(scopeElement, applyFn) {
  if (!scopeElement) return;
  const queryInput = scopeElement.querySelector("[data-filter='query']");
  const fromInput = scopeElement.querySelector("[data-filter='from']");
  const toInput = scopeElement.querySelector("[data-filter='to']");
  const applyButton = scopeElement.querySelector("[data-filter='apply']");
  const clearButton = scopeElement.querySelector("[data-filter='clear']");

  [queryInput, fromInput, toInput].forEach((input) => {
    input.addEventListener("input", applyFn);
  });

  if (applyButton) {
    applyButton.addEventListener("click", applyFn);
  }

  clearButton.addEventListener("click", () => {
    queryInput.value = "";
    fromInput.value = "";
    toInput.value = "";
    applyFn();
  });
}

function setFormEditState(form, isEditing) {
  if (!form) return;
  const submitButton = form.querySelector("[data-submit-label]");
  const cancelButton = form.querySelector("[data-edit-cancel]");

  const heading = form.querySelector(".form-header h3");
  form.classList.toggle("is-editing", Boolean(isEditing));
  if (heading) {
    heading.textContent = isEditing ? "Edit Record" : "Create Record";
  }

  if (isEditing) {
    if (submitButton) {
      submitButton.textContent = "Update Record";
    }
    if (cancelButton) {
      cancelButton.classList.remove("is-hidden");
    }
  } else {
    delete form.dataset.editId;
    if (submitButton) {
      submitButton.textContent = submitButton.dataset.submitLabel || "Save Record";
    }
    if (cancelButton) {
      cancelButton.classList.add("is-hidden");
    }
    form.reset();
  }
}

function fillForm(form, record, fields) {
  if (!form || !record) return;
  // Use the form's own field names so every input is filled even when the
  // hand-kept list drifts from the markup (e.g. complainant vs reported_by).
  const formFields = [...new Set([...form.elements].map((element) => element.name).filter(Boolean))];
  const fieldNames = formFields.length ? formFields : fields;
  fieldNames.forEach((field) => {
    if (field === "sex") {
      const radio = form.querySelector(`input[name="sex"][value="${record.sex}"]`);
      if (radio) radio.checked = true;
      return;
    }
    const input = form.querySelector(`[name="${field}"]`);
    if (input) {
      input.value = record[field] ?? "";
    }
  });
}

function attachRowActions({ tableElement, tableName, getRecords, form, fields, reloadFn }) {
  if (!tableElement) return;
  tableElement.addEventListener("click", async (event) => {
    const editButton = event.target.closest("[data-action='edit']");
    const archiveButton = event.target.closest("[data-action='archive']");
    const dismissButton = event.target.closest("[data-action='dismiss']");

    if ((editButton || archiveButton || dismissButton) && !canEditRecords()) {
      toast("Read-only access: Head can view and export records only.", { type: "error" });
      return;
    }

    if (editButton) {
      const id = editButton.dataset.id;
      const records = getRecords();
      const record = records.find((item) => String(item.id) === String(id));
      if (!record) return;
      form.dataset.editId = id;
      fillForm(form, record, fields);
      setFormEditState(form, true);
      form.scrollIntoView({ behavior: "smooth", block: "start" });
      const firstField = form.querySelector("input:not([type='hidden']):not([readonly]), select, textarea");
      if (firstField) firstField.focus({ preventScroll: true });
      return;
    }

    if (archiveButton) {
      const id = archiveButton.dataset.id;
      if (!id) return;
      const confirmed = await confirmDialog({
        title: "Archive this record?",
        message: "It will move to Archived Records, where you can view or restore it later.",
        confirmText: "Archive",
      });
      if (!confirmed) return;

      archiveButton.disabled = true;
      try {
        await archiveRow(tableName, id);
        if (form?.dataset.editId === String(id)) setFormEditState(form, false);
        await reloadFn();
        await loadDashboard();
        toast("Record archived. You can restore it from Archived Records.", { type: "success" });
      } catch (error) {
        archiveButton.disabled = false;
        toast(error.message || "Unable to archive record.", { type: "error" });
      }
    }

    if (dismissButton) {
      const id = dismissButton.dataset.id;
      if (!id) return;
      const confirmed = await confirmDialog({
        title: "Move this case to Case Dismissal?",
        message: "The case leaves the Major Offense log. You can restore it from the Case Dismissal page.",
        confirmText: "Move to Dismissal",
        danger: true,
      });
      if (!confirmed) return;

      dismissButton.disabled = true;
      try {
        await dismissMajorRow(id);
        sessionStorage.setItem("caseDismissalNotice", "Case moved to dismissal successfully.");
        window.location.href = CASE_DISMISSAL_PAGE;
      } catch (error) {
        dismissButton.disabled = false;
        toast(error.message || "Unable to move case to dismissal.", { type: "error" });
      }
    }
  });
}

function attachCancelEdit(form) {
  if (!form) return;
  const cancelButton = form.querySelector("[data-edit-cancel]");
  if (!cancelButton) return;
  cancelButton.addEventListener("click", () => setFormEditState(form, false));
}

async function loadRecords() {
  try {
    loadFailures.delete(tableBody);
    const queryContext = { orgId: await getScopedReadOrganizationId(), period: getAcademicPeriodRange() };
    const [periodRows, tagRows] = await Promise.all([
      fetchTableRows(TABLES.minor, "date_of_complaint", queryContext),
      fetchGoodMoralTagRows(TABLES.minor, "date_of_complaint", queryContext),
    ]);
    minorRecords = periodRows;
    goodmoralTagMinorRecords = tagRows;
    flagGoodMoralFromMinor();
    applyMinorFilters();
    updateDashboardCounters();
  } catch (error) {
    loadFailures.add(tableBody);
    minorRecords = [];
    goodmoralTagMinorRecords = [];
    renderRows([]);
    updateDashboardCounters();
  }
}

async function loadMajorRecords() {
  try {
    loadFailures.delete(majorTableBody);
    const queryContext = { orgId: await getScopedReadOrganizationId(), period: getAcademicPeriodRange() };
    const [periodRows, tagRows] = await Promise.all([
      fetchTableRows(TABLES.major, "date_of_complaint", queryContext),
      fetchGoodMoralTagRows(TABLES.major, "date_of_complaint", queryContext),
    ]);
    majorRecords = periodRows;
    goodmoralTagMajorRecords = tagRows;
    flagGoodMoralFromMinor();
    applyMajorFilters();
    updateDashboardCounters();
  } catch (error) {
    loadFailures.add(majorTableBody);
    majorRecords = [];
    goodmoralTagMajorRecords = [];
    renderMajorRows([]);
    updateDashboardCounters();
  }
}

// Academic Period Management
function getAcademicPeriod() {
  const year = localStorage.getItem("academicYear") || "2024-2025";
  const semester = normalizeSemesterLabel(localStorage.getItem("semester")) || "First Semester";
  return { year, semester };
}

function normalizeSemesterLabel(value) {
  const raw = String(value || "").trim().toLowerCase();
  if (!raw) return "";

  if (raw === "first" || raw === "1st" || raw.includes("first")) {
    return "First Semester";
  }
  if (raw === "second" || raw === "2nd" || raw.includes("second")) {
    return "Second Semester";
  }
  if (raw === "summer" || raw.includes("summer")) {
    return "Summer Class";
  }

  return "";
}

function getSemesterFilterCandidates(value) {
  const normalized = normalizeSemesterLabel(value);
  if (!normalized) return [];

  const variants = [normalized];
  if (normalized === "First Semester") variants.push("1st Semester");
  if (normalized === "Second Semester") variants.push("2nd Semester");
  return Array.from(new Set(variants));
}

function setAcademicPeriod(year, semester) {
  localStorage.setItem("academicYear", year);
  localStorage.setItem("semester", normalizeSemesterLabel(semester) || "First Semester");
}

function formatAcademicYear(input) {
  // Remove all non-digit characters
  let digits = input.replace(/\D/g, '');
  
  // Limit to 8 digits max
  if (digits.length > 8) {
    digits = digits.substring(0, 8);
  }
  
  // Format as YYYY-YYYY
  if (digits.length >= 4) {
    const firstYear = digits.substring(0, 4);
    const secondYear = digits.substring(4, 8);
    return secondYear ? `${firstYear}-${secondYear}` : firstYear;
  }
  
  return digits;
}

function updateAcademicPeriodDisplay() {
  if (!academicPeriodDisplay) return;
  const { year, semester } = getAcademicPeriod();
  academicPeriodDisplay.textContent = `${semester} AY ${year}`;
}

function setAcademicPeriodLoading(isLoading) {
  isAcademicPeriodLoading = Boolean(isLoading);
  if (academicPeriodLoading) {
    academicPeriodLoading.hidden = !isAcademicPeriodLoading;
  }
  if (globalLoadingOverlay) {
    globalLoadingOverlay.hidden = !isAcademicPeriodLoading;
  }

  [academicYearInput, semesterSelect].filter(Boolean).forEach((field) => {
    field.disabled = isAcademicPeriodLoading;
  });
}

function getAcademicPeriodRange() {
  const { year, semester } = getAcademicPeriod();
  const normalizedYear = String(year || "").trim();
  const normalizedSemester = normalizeSemesterLabel(semester);
  const match = normalizedYear.match(/^(\d{4})-(\d{4})$/);
  if (!match || !normalizedSemester) return null;

  const startYear = Number(match[1]);
  const endYear = Number(match[2]);
  if (!Number.isInteger(startYear) || !Number.isInteger(endYear) || endYear !== startYear + 1) {
    return null;
  }

  let startDate;
  let endDate;

  if (normalizedSemester === "First Semester") {
    startDate = new Date(startYear, 7, 1);
    endDate = new Date(startYear, 11, 31);
  } else if (normalizedSemester === "Second Semester") {
    startDate = new Date(endYear, 0, 1);
    endDate = new Date(endYear, 4, 31);
  } else if (normalizedSemester === "Summer Class") {
    startDate = new Date(endYear, 5, 1);
    endDate = new Date(endYear, 6, 31);
  } else {
    return null;
  }

  const toISODate = (value) => {
    const yyyy = value.getFullYear();
    const mm = String(value.getMonth() + 1).padStart(2, "0");
    const dd = String(value.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  return {
    year: normalizedYear,
    semester: normalizedSemester,
    startDate: toISODate(startDate),
    endDate: toISODate(endDate),
  };
}

function getAssetUrl(path) {
  return new URL(path, window.location.href).href;
}

function waitForPrintImages(printWindow) {
  const images = Array.from(printWindow.document.images || []);

  if (images.length === 0) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    let remaining = images.length;
    let resolved = false;

    const finish = () => {
      if (resolved) return;
      resolved = true;
      resolve();
    };

    const markDone = () => {
      remaining -= 1;
      if (remaining <= 0) {
        finish();
      }
    };

    images.forEach((image) => {
      if (image.complete) {
        markDone();
        return;
      }

      image.addEventListener("load", markDone, { once: true });
      image.addEventListener("error", markDone, { once: true });
    });

    setTimeout(finish, 1500);
  });
}

async function writePrintDocument(printWindow, html) {
  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
  await waitForPrintImages(printWindow);
  printWindow.focus();
  printWindow.print();
}

function initializeAcademicPeriod() {
  const { year, semester } = getAcademicPeriod();
  setAcademicPeriod(year, semester);
  
  if (academicYearInput) {
    academicYearInput.value = year;
    
    academicYearInput.addEventListener("input", (e) => {
      const cursorPosition = e.target.selectionStart;
      const oldValue = e.target.value;
      const formatted = formatAcademicYear(e.target.value);
      
      e.target.value = formatted;
      
      // Adjust cursor position after formatting
      let newCursorPosition = cursorPosition;
      if (formatted.length > oldValue.length && cursorPosition === 5) {
        newCursorPosition = 6; // Move cursor after the hyphen
      }
      e.target.setSelectionRange(newCursorPosition, newCursorPosition);
      
      setAcademicPeriod(formatted, getAcademicPeriod().semester);
      updateAcademicPeriodDisplay();
    });
    
    academicYearInput.addEventListener("blur", async (e) => {
      // Ensure proper format on blur
      const formatted = formatAcademicYear(e.target.value);
      e.target.value = formatted;
      setAcademicPeriod(formatted, getAcademicPeriod().semester);
      updateAcademicPeriodDisplay();
      await reloadAllDataForCurrentScope();
    });
  }
  
  if (semesterSelect) {
    semesterSelect.value = semester;
    semesterSelect.addEventListener("change", async (e) => {
      const newSemester = e.target.value;
      setAcademicPeriod(getAcademicPeriod().year, newSemester);
      updateAcademicPeriodDisplay();
      await reloadAllDataForCurrentScope();
    });
  }
  
  updateAcademicPeriodDisplay();
}

async function parseApiResponse(response) {
  const text = await response.text();

  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return {
      raw: text,
      error: `Non-JSON response received (${response.status}).`,
    };
  }
}

async function loadAnalyticsSummary() {
  try {
    const supabase = await getSupabase();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      analyticsSummary = null;
      renderAnalyticsModule();
      return null;
    }

    const query = new URLSearchParams();
    const period = getAcademicPeriodRange();
    console.log("Selected Year:", period?.year || null);
    console.log("Selected Semester:", period?.semester || null);
    if (canAccessAllOrganizations() && selectedHeadOrganizationId) {
      query.set("organization_id", String(selectedHeadOrganizationId));
    }
    if (period) {
      query.set("academic_year", period.year);
      query.set("semester", period.semester);
    }

    const response = await fetch(`/api/analytics${query.toString() ? `?${query.toString()}` : ""}`, {
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
      cache: "no-store",
    });

    const data = await parseApiResponse(response);
    if (!response.ok) {
      throw new Error(data?.error || data?.message || `Analytics request failed (${response.status})`);
    }

    analyticsSummary = normalizeAnalyticsSummary(data);
    renderAnalyticsModule(analyticsSummary);
    return analyticsSummary;
  } catch (error) {
    analyticsSummary = null;
    renderAnalyticsModule();
    return null;
  }
}

// Counts use the records loaded for the selected period, which already exclude
// archived rows. "Pending" uses the same rule as Analytics (isRecordCompleted).
async function loadDashboard() {
  const offenseCases = minorRecords.length + majorRecords.length;
  const pendingSanctions =
    minorRecords.filter((record) => !isRecordCompleted("minor", record)).length +
    majorRecords.filter((record) => !isRecordCompleted("major", record)).length;
  const sanctioned = offenseCases - pendingSanctions;
  const requests =
    uniformRecords.length +
    gatepassRecords.length +
    goodmoralRecords.length +
    idreplacementRecords.length +
    leaveofabsenceRecords.length;

  const setStat = (key, value) => {
    document.querySelectorAll(`[data-stat='${key}']`).forEach((element) => {
      element.textContent = value;
    });
  };
  setStat("active", offenseCases);
  setStat("pending", pendingSanctions);
  setStat("resolvecases", sanctioned);
  setStat("requests", requests);
  setStat("resolved-rate", offenseCases ? `${Math.round((sanctioned / offenseCases) * 100)}% of offense cases` : "No offense cases yet");
  setStat("total-records", `${offenseCases + requests} total`);

  const { year, semester } = getAcademicPeriod();
  document.querySelectorAll("[data-period-label]").forEach((element) => {
    element.textContent = `${semester} AY ${year}`;
  });
}

async function loadUniformRecords() {
  try {
    loadFailures.delete(uniformTableBody);
    uniformRecords = await fetchTableRows(TABLES.uniform, "date");
    applyUniformFilters();
    updateDashboardCounters();
  } catch (error) {
    loadFailures.add(uniformTableBody);
    uniformRecords = [];
    renderUniformRows([]);
    updateDashboardCounters();
  }
}

async function loadGatepassRecords() {
  try {
    loadFailures.delete(gatepassTableBody);
    gatepassRecords = await fetchTableRows(TABLES.gatepass, "date");
    applyGatepassFilters();
    updateDashboardCounters();
  } catch (error) {
    loadFailures.add(gatepassTableBody);
    gatepassRecords = [];
    renderGatepassRows([]);
    updateDashboardCounters();
  }
}

async function loadGoodmoralRecords() {
  try {
    loadFailures.delete(goodmoralTableBody);
    const queryContext = { orgId: await getScopedReadOrganizationId(), period: getAcademicPeriodRange() };
    const [goodmoralRows, minorTagRows, majorTagRows] = await Promise.all([
      fetchTableRows(TABLES.goodmoral, "date", queryContext),
      fetchGoodMoralTagRows(TABLES.minor, "date_of_complaint", queryContext),
      fetchGoodMoralTagRows(TABLES.major, "date_of_complaint", queryContext),
    ]);
    goodmoralRecords = goodmoralRows;
    goodmoralTagMinorRecords = minorTagRows;
    goodmoralTagMajorRecords = majorTagRows;
    flagGoodMoralFromMinor();
    applyGoodmoralFilters();
    updateDashboardCounters();
  } catch (error) {
    loadFailures.add(goodmoralTableBody);
    goodmoralRecords = [];
    renderGoodmoralRows([]);
    updateDashboardCounters();
  }
}

async function loadIdreplacementRecords() {
  try {
    loadFailures.delete(idreplacementTableBody);
    idreplacementRecords = await fetchTableRows(TABLES.idreplacement, "date");
    applyIdreplacementFilters();
    updateDashboardCounters();
  } catch (error) {
    loadFailures.add(idreplacementTableBody);
    idreplacementRecords = [];
    renderIdreplacementRows([]);
    updateDashboardCounters();
  }
}

async function loadLeaveofabsenceRecords() {
  try {
    loadFailures.delete(leaveofabsenceTableBody);
    leaveofabsenceRecords = await fetchTableRows(TABLES.leaveofabsence, "date");
    applyLeaveofabsenceFilters();
    updateDashboardCounters();
  } catch (error) {
    loadFailures.add(leaveofabsenceTableBody);
    leaveofabsenceRecords = [];
    renderLeaveofabsenceRows([]);
    updateDashboardCounters();
  }
}

async function reloadAllDataForCurrentScope() {
  analyticsDateRange = { from: "", to: "" };
  syncAnalyticsDateControls("all");
  setAcademicPeriodLoading(true);
  try {
    showTablesLoading();
    const [orgId, period] = await Promise.all([
      getScopedReadOrganizationId(),
      Promise.resolve(getAcademicPeriodRange()),
    ]);

    console.log("Selected Year:", period?.year || null);
    console.log("Selected Semester:", period?.semester || null);

    const queryContext = { orgId, period };
    const [
      minorResult,
      majorResult,
      goodmoralTagMinorResult,
      goodmoralTagMajorResult,
      uniformResult,
      gatepassResult,
      goodmoralResult,
      idreplacementResult,
      leaveofabsenceResult,
    ] = await Promise.allSettled([
      fetchTableRows(TABLES.minor, "date_of_complaint", queryContext),
      fetchTableRows(TABLES.major, "date_of_complaint", queryContext),
      fetchGoodMoralTagRows(TABLES.minor, "date_of_complaint", queryContext),
      fetchGoodMoralTagRows(TABLES.major, "date_of_complaint", queryContext),
      fetchTableRows(TABLES.uniform, "date", queryContext),
      fetchTableRows(TABLES.gatepass, "date", queryContext),
      fetchTableRows(TABLES.goodmoral, "date", queryContext),
      fetchTableRows(TABLES.idreplacement, "date", queryContext),
      fetchTableRows(TABLES.leaveofabsence, "date", queryContext),
    ]);

    minorRecords = minorResult.status === "fulfilled" ? (minorResult.value || []) : [];
    majorRecords = majorResult.status === "fulfilled" ? (majorResult.value || []) : [];
    goodmoralTagMinorRecords = goodmoralTagMinorResult.status === "fulfilled" ? (goodmoralTagMinorResult.value || []) : [];
    goodmoralTagMajorRecords = goodmoralTagMajorResult.status === "fulfilled" ? (goodmoralTagMajorResult.value || []) : [];
    uniformRecords = uniformResult.status === "fulfilled" ? (uniformResult.value || []) : [];
    gatepassRecords = gatepassResult.status === "fulfilled" ? (gatepassResult.value || []) : [];
    goodmoralRecords = goodmoralResult.status === "fulfilled" ? (goodmoralResult.value || []) : [];
    idreplacementRecords = idreplacementResult.status === "fulfilled" ? (idreplacementResult.value || []) : [];
    leaveofabsenceRecords = leaveofabsenceResult.status === "fulfilled" ? (leaveofabsenceResult.value || []) : [];

    if (minorResult.status === "rejected") loadFailures.add(tableBody);
    else loadFailures.delete(tableBody);
    if (majorResult.status === "rejected") loadFailures.add(majorTableBody);
    else loadFailures.delete(majorTableBody);
    if (uniformResult.status === "rejected") loadFailures.add(uniformTableBody);
    else loadFailures.delete(uniformTableBody);
    if (gatepassResult.status === "rejected") loadFailures.add(gatepassTableBody);
    else loadFailures.delete(gatepassTableBody);
    if (goodmoralResult.status === "rejected") loadFailures.add(goodmoralTableBody);
    else loadFailures.delete(goodmoralTableBody);
    if (idreplacementResult.status === "rejected") loadFailures.add(idreplacementTableBody);
    else loadFailures.delete(idreplacementTableBody);
    if (leaveofabsenceResult.status === "rejected") loadFailures.add(leaveofabsenceTableBody);
    else loadFailures.delete(leaveofabsenceTableBody);
    if (loadFailures.size) {
      toast("Some records could not be loaded. Check your connection and try again.", { type: "error" });
    }

    flagGoodMoralFromMinor();
    applyMinorFilters();
    applyMajorFilters();
    applyUniformFilters();
    applyGatepassFilters();
    applyGoodmoralFilters();
    applyIdreplacementFilters();
    applyLeaveofabsenceFilters();
    updateDashboardCounters();
    await loadDashboard();

    try {
      await loadAnalyticsSummary();
    } catch {
      analyticsSummary = null;
      renderAnalyticsModule();
    }
  } finally {
    setAcademicPeriodLoading(false);
  }
}

navButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const targetTab = button.dataset.tab;
    if (!targetTab) return;
    switchTab(targetTab);
    const sidebar = document.getElementById("sidebarNav");
    if (sidebar && window.bootstrap && sidebar.classList.contains("show")) {
      window.bootstrap.Offcanvas.getOrCreateInstance(sidebar).hide();
    }
  });
});

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target.closest("[data-open-tab]") : null;
  if (!target) return;
  switchTab(target.dataset.openTab);
  window.scrollTo({ top: 0, behavior: "smooth" });
});

heroButtons.forEach((button) => {
  button.addEventListener("click", () => {
    switchTab(button.dataset.tab);
    const scrollTarget = button.dataset.scroll;
    if (scrollTarget) {
      const element = document.getElementById(scrollTarget);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  });
});

switchTab(getPreferredTab(), { persist: false });
// Back/forward and links like index.html#minor switch tabs without a reload.
window.addEventListener("hashchange", () => {
  const target = String(window.location.hash || "").replace(/^#/, "");
  if (hasTab(target)) {
    switchTab(target);
    window.scrollTo(0, 0);
  }
});

// The URL hash names the open tab; don't let the browser jump to the section.
if (window.location.hash) {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.addEventListener("load", () => setTimeout(() => window.scrollTo(0, 0), 0), { once: true });
  requestAnimationFrame(() => window.scrollTo(0, 0));
}
initializeInsightModal();
initializeSanctionPicker();
initializeAnalyticsDateFilter();


if (recordForm) {
  recordForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!canEditRecords()) {
      setFormStatus(formStatus, "Read-only access: Head can view and export only.", "error");
      return;
    }
    setFormStatus(formStatus, "Saving record...", "busy");
    const formData = new FormData(recordForm);
    const payload = Object.fromEntries(formData.entries());
    const editId = recordForm.dataset.editId;

    try {
      if (editId) await updateRow(TABLES.minor, editId, payload);
      else await createRow(TABLES.minor, payload);

      setFormEditState(recordForm, false);
      setFormStatus(formStatus, editId ? "Record updated." : "Record saved.", "success");
      toast(editId ? "Record updated." : "Record saved.", { type: "success" });
      await loadRecords();
      await loadDashboard();
    } catch (error) {
      setFormStatus(formStatus, error.message || "Something went wrong. Please try again.", "error");
    }
  });
}

if (majorForm) {
  majorForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!canEditRecords()) {
      setFormStatus(majorStatus, "Read-only access: Head can view and export only.", "error");
      return;
    }
    setFormStatus(majorStatus, "Saving record...", "busy");
    const formData = new FormData(majorForm);
    const payload = Object.fromEntries(formData.entries());
    const editId = majorForm.dataset.editId;

    try {
      if (editId) await updateRow(TABLES.major, editId, payload);
      else await createRow(TABLES.major, payload);

      setFormEditState(majorForm, false);
      setFormStatus(majorStatus, editId ? "Record updated." : "Record saved.", "success");
      toast(editId ? "Record updated." : "Record saved.", { type: "success" });
      await loadMajorRecords();
      await loadDashboard();
    } catch (error) {
      setFormStatus(majorStatus, error.message || "Something went wrong. Please try again.", "error");
    }
  });
}

if (uniformForm) {
  uniformForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!canEditRecords()) {
      setFormStatus(uniformStatus, "Read-only access: Head can view and export only.", "error");
      return;
    }
    setFormStatus(uniformStatus, "Saving record...", "busy");
    const formData = new FormData(uniformForm);
    const payload = Object.fromEntries(formData.entries());
    const editId = uniformForm.dataset.editId;

    try {
      if (editId) await updateRow(TABLES.uniform, editId, payload);
      else await createRow(TABLES.uniform, payload);

      setFormEditState(uniformForm, false);
      setFormStatus(uniformStatus, editId ? "Record updated." : "Record saved.", "success");
      toast(editId ? "Record updated." : "Record saved.", { type: "success" });
      await loadUniformRecords();
      await loadDashboard();
    } catch (error) {
      setFormStatus(uniformStatus, error.message || "Something went wrong. Please try again.", "error");
    }
  });
}

if (gatepassForm) {
  gatepassForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!canEditRecords()) {
      setFormStatus(gatepassStatus, "Read-only access: Head can view and export only.", "error");
      return;
    }
    setFormStatus(gatepassStatus, "Saving record...", "busy");
    const formData = new FormData(gatepassForm);
    const payload = Object.fromEntries(formData.entries());
    const editId = gatepassForm.dataset.editId;

    try {
      if (editId) await updateRow(TABLES.gatepass, editId, payload);
      else await createRow(TABLES.gatepass, payload);

      setFormEditState(gatepassForm, false);
      setFormStatus(gatepassStatus, editId ? "Record updated." : "Record saved.", "success");
      toast(editId ? "Record updated." : "Record saved.", { type: "success" });
      await loadGatepassRecords();
      await loadDashboard();
    } catch (error) {
      setFormStatus(gatepassStatus, error.message || "Something went wrong. Please try again.", "error");
    }
  });
}

if (goodmoralForm) {
  goodmoralForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!canEditRecords()) {
      setFormStatus(goodmoralStatus, "Read-only access: Head can view and export only.", "error");
      return;
    }
    const formData = new FormData(goodmoralForm);
    const payload = Object.fromEntries(formData.entries());
    const editId = goodmoralForm.dataset.editId;
    const offenseSummary = getGoodMoralOffenseMatches(payload.sr_code);

    if (offenseSummary.totalCount > 0) {
      pendingGoodmoralSubmission = { payload, editId };
      setFormStatus(goodmoralStatus, "Existing offense records found. Review the popup before saving.", "info");
      openGoodMoralOffenseModal({
        record: payload,
        mode: "confirm",
        confirmText: editId ? "Confirm Update" : "Save Record",
      });
      return;
    }

    setFormStatus(goodmoralStatus, "Saving record...", "busy");
    await saveGoodMoralRecord(payload, editId);
  });
}

if (goodmoralOffenseConfirmBtn) {
  goodmoralOffenseConfirmBtn.addEventListener("click", async () => {
    if (!pendingGoodmoralSubmission) return;
    const { payload, editId } = pendingGoodmoralSubmission;
    pendingGoodmoralSubmission = null;
    closeGoodMoralOffenseModal();
    setFormStatus(goodmoralStatus, "Saving record...", "busy");
    await saveGoodMoralRecord(payload, editId);
  });
}

if (goodmoralOffenseModal) {
  goodmoralOffenseModal.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest("[data-goodmoral-offense-close='true']")) {
      closeGoodMoralOffenseModal();
      return;
    }
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && goodmoralOffenseModal && !goodmoralOffenseModal.hidden) {
      closeGoodMoralOffenseModal();
    }
  });
}

if (idreplacementForm) {
  idreplacementForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!canEditRecords()) {
      setFormStatus(idreplacementStatus, "Read-only access: Head can view and export only.", "error");
      return;
    }
    setFormStatus(idreplacementStatus, "Saving record...", "busy");
    const formData = new FormData(idreplacementForm);
    const payload = Object.fromEntries(formData.entries());
    const editId = idreplacementForm.dataset.editId;

    try {
      if (editId) await updateRow(TABLES.idreplacement, editId, payload);
      else await createRow(TABLES.idreplacement, payload);

      setFormEditState(idreplacementForm, false);
      setFormStatus(idreplacementStatus, editId ? "Record updated." : "Record saved.", "success");
      toast(editId ? "Record updated." : "Record saved.", { type: "success" });
      await loadIdreplacementRecords();
      await loadDashboard();
    } catch (error) {
      setFormStatus(idreplacementStatus, error.message || "Something went wrong. Please try again.", "error");
    }
  });
}

if (leaveofabsenceForm) {
  leaveofabsenceForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!canEditRecords()) {
      setFormStatus(leaveofabsenceStatus, "Read-only access: Head can view and export only.", "error");
      return;
    }
    setFormStatus(leaveofabsenceStatus, "Saving record...", "busy");
    const formData = new FormData(leaveofabsenceForm);
    const payload = Object.fromEntries(formData.entries());
    const editId = leaveofabsenceForm.dataset.editId;

    try {
      if (editId) await updateRow(TABLES.leaveofabsence, editId, payload);
      else await createRow(TABLES.leaveofabsence, payload);

      setFormEditState(leaveofabsenceForm, false);
      setFormStatus(leaveofabsenceStatus, editId ? "Record updated." : "Record saved.", "success");
      toast(editId ? "Record updated." : "Record saved.", { type: "success" });
      await loadLeaveofabsenceRecords();
      await loadDashboard();
    } catch (error) {
      setFormStatus(leaveofabsenceStatus, error.message || "Something went wrong. Please try again.", "error");
    }
  });
}

if (exportButton) {
  exportButton.addEventListener("click", () => {
    openPrintView();
  });
}

if (exportMajorButton) {
  exportMajorButton.addEventListener("click", () => {
    openMajorPrintView();
  });
}

if (exportUniformButton) {
  exportUniformButton.addEventListener("click", () => {
    openUniformPrintView();
  });
}

if (exportGatepassButton) {
  exportGatepassButton.addEventListener("click", () => {
    openGatepassPrintView();
  });
}

if (exportGoodmoralButton) {
  exportGoodmoralButton.addEventListener("click", () => {
    openGoodmoralPrintView();
  });
}

if (exportIdreplacementButton) {
  exportIdreplacementButton.addEventListener("click", () => {
    openIdreplacementPrintView();
  });
}

if (exportLeaveofabsenceButton) {
  exportLeaveofabsenceButton.addEventListener("click", () => {
    openLeaveofabsencePrintView();
  });
}

document.querySelectorAll("[data-archive]").forEach((button) => {
  button.addEventListener("click", () => {
    exportArchiveCsv(button.dataset.archive);
  });
});

updateDashboardCounters();
initializeAcademicPeriod();

setupFilters(minorFilter, applyMinorFilters);
setupFilters(majorFilter, applyMajorFilters);
setupFilters(uniformFilter, applyUniformFilters);
setupFilters(gatepassFilter, applyGatepassFilters);
setupFilters(goodmoralFilter, applyGoodmoralFilters);
setupFilters(idreplacementFilter, applyIdreplacementFilters);
setupFilters(leaveofabsenceFilter, applyLeaveofabsenceFilters);

attachRowActions({
  tableElement: tableBody,
  tableName: TABLES.minor,
  getRecords: () => minorRecords,
  form: recordForm,
  fields: [
    "date_of_complaint",
    "name_of_student",
    "sr_code",
    "year_program",
    "contact_number",
    "reported_by",
    "sex",
    "offense",
    "sanction",
    "date_of_sanction",
  ],
  reloadFn: loadRecords,
});

attachRowActions({
  tableElement: majorTableBody,
  tableName: TABLES.major,
  getRecords: () => majorRecords,
  form: majorForm,
  fields: [
    "date_of_complaint",
    "name_of_student",
    "sr_code",
    "year_program",
    "contact_number",
    "reported_by",
    "sex",
    "offense",
    "sanction",
    "date_of_sanction",
  ],
  reloadFn: loadMajorRecords,
});

attachRowActions({
  tableElement: uniformTableBody,
  tableName: TABLES.uniform,
  getRecords: () => uniformRecords,
  form: uniformForm,
  fields: ["date", "time_in", "time_out", "name", "sr_code", "course", "sex", "reason"],
  reloadFn: loadUniformRecords,
});

attachRowActions({
  tableElement: gatepassTableBody,
  tableName: TABLES.gatepass,
  getRecords: () => gatepassRecords,
  form: gatepassForm,
  fields: ["date", "time_in", "time_out", "name", "sr_code", "course", "sex", "reason"],
  reloadFn: loadGatepassRecords,
});

attachRowActions({
  tableElement: goodmoralTableBody,
  tableName: TABLES.goodmoral,
  getRecords: () => goodmoralRecords,
  form: goodmoralForm,
  fields: ["date", "time_in", "time_out", "name", "sr_code", "course", "sex", "purpose"],
  reloadFn: loadGoodmoralRecords,
});

attachRowActions({
  tableElement: idreplacementTableBody,
  tableName: TABLES.idreplacement,
  getRecords: () => idreplacementRecords,
  form: idreplacementForm,
  fields: ["date", "time_in", "time_out", "name", "sr_code", "course", "sex", "reason"],
  reloadFn: loadIdreplacementRecords,
});

attachRowActions({
  tableElement: leaveofabsenceTableBody,
  tableName: TABLES.leaveofabsence,
  getRecords: () => leaveofabsenceRecords,
  form: leaveofabsenceForm,
  fields: ["date", "time_in", "time_out", "name", "sr_code", "course", "sex", "semester_period_covered"],
  reloadFn: loadLeaveofabsenceRecords,
});

// Give every record form a clear edit mode (label + cancel), and better
// validation feedback, without repeating the markup in index.html.
[
  [recordForm, formStatus],
  [majorForm, majorStatus],
  [uniformForm, uniformStatus],
  [gatepassForm, gatepassStatus],
  [goodmoralForm, goodmoralStatus],
  [idreplacementForm, idreplacementStatus],
  [leaveofabsenceForm, leaveofabsenceStatus],
].forEach(([form, statusElement]) => {
  if (!form) return;
  const submitButton = form.querySelector("button[type='submit']");
  if (submitButton && !submitButton.dataset.submitLabel) {
    submitButton.dataset.submitLabel = submitButton.textContent.trim() || "Save Record";
  }
  if (submitButton && !form.querySelector("[data-edit-cancel]")) {
    const actions = document.createElement("div");
    actions.className = "form-actions";
    submitButton.replaceWith(actions);
    const cancelButton = document.createElement("button");
    cancelButton.type = "button";
    cancelButton.className = "ghost is-hidden";
    cancelButton.dataset.editCancel = "";
    cancelButton.textContent = "Cancel Edit";
    actions.append(submitButton, cancelButton);
  }
  form.querySelectorAll("input[name='contact_number']").forEach((input) => {
    input.setAttribute("inputmode", "tel");
    input.setAttribute("autocomplete", "off");
  });
  form.querySelectorAll(".form-grid input[type='text']").forEach((input) => {
    if (!input.hasAttribute("autocomplete")) input.setAttribute("autocomplete", "off");
  });
  enhanceFormValidation(form, statusElement);
  form.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && form.dataset.editId) {
      setFormEditState(form, false);
      setFormStatus(statusElement, "Edit cancelled.", "info");
    }
  });
});

attachCancelEdit(recordForm);
attachCancelEdit(majorForm);
attachCancelEdit(uniformForm);
attachCancelEdit(gatepassForm);
attachCancelEdit(goodmoralForm);
attachCancelEdit(idreplacementForm);
attachCancelEdit(leaveofabsenceForm);

// Check page access by role
(async function checkAdminUser() {
  const supabase = await getSupabase();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  
  if (!session) {
    window.location.href = "login.html";
    return;
  }
  
  // Admin should use admin page. Head and coordinator use this page.
  try {
    const { data: userAccount } = await supabase
      .from("user_accounts")
      .select("role, organization_id, organizations(name)")
      .eq("user_id", session.user.id)
      .single();

    if (userAccount?.role) {
      currentUserRole = String(userAccount.role || "").trim().toLowerCase();
      localStorage.setItem("userRole", currentUserRole);
    }

    hasGlobalHeadAccess = isHeadWithGlobalAccess(
      userAccount?.role,
      userAccount?.organizations?.name
    );

    if (userAccount && userAccount.organization_id) {
      localStorage.setItem("organizationId", String(userAccount.organization_id));
      currentOrganizationId = userAccount.organization_id;
      currentUserId = session.user.id;
    }

    if (userAccount && userAccount.role === ROLE_ADMIN) {
      window.location.replace("admin.html");
      return;
    }

    if (userAccount && userAccount.role === ROLE_HEAD) {
      applyHeadInterfaceRestrictions();
      await initializeHeadOrganizationFilter();
    }

    await reloadAllDataForCurrentScope();
  } catch (error) {
    // Cannot confirm this session is a registered account - fail closed, same as auth-guard.js.
    console.log("Could not verify account registration, signing out.", error);
    await supabase.auth.signOut();
    localStorage.removeItem("organizationId");
    localStorage.removeItem("userRole");
    localStorage.removeItem("headOrganizationFilterId");
    window.location.href = "login.html";
  }
})();
