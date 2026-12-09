import { getSupabase } from "./supabaseClient.js?v=5";

const statusEl = document.getElementById("archive-status");

const TABLE_MAP = {
  minor: {
    table: "minor_offenses",
    fileName: "minor-offenses-archive.csv",
    headers: [
      "id",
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
      "academic_year",
      "semester",
      "created_at",
    ],
  },
  uniform: {
    table: "non_wearing_uniform",
    fileName: "non-wearing-uniform-archive.csv",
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
      "academic_year",
      "semester",
      "created_at",
    ],
  },
  gatepass: {
    table: "gatepass",
    fileName: "gatepass-archive.csv",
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
      "academic_year",
      "semester",
      "created_at",
    ],
  },
  goodmoral: {
    table: "good_moral",
    fileName: "good-moral-archive.csv",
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
      "academic_year",
      "semester",
      "created_at",
    ],
  },
};

function toCsvValue(value) {
  let text = String(value ?? "");
  // A leading = + - @ (or tab/CR) makes spreadsheet apps run the cell as a formula.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  if (/[",\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function buildCsv(headers, rows) {
  const headerLine = headers.join(",");
  const lines = rows.map((row) => headers.map((key) => toCsvValue(row[key])).join(","));
  return [headerLine, ...lines].join("\n");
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

async function exportArchive(type) {
  const config = TABLE_MAP[type];
  if (!config) return;
  if (statusEl) statusEl.textContent = "Preparing archive...";

  try {
    const supabase = await getSupabase();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      throw new Error("Session expired. Please login again.");
    }

    const { data: account } = await supabase
      .from("user_accounts")
      .select("organization_id")
      .eq("user_id", session.user.id)
      .single();

    const organizationId = account?.organization_id;

    const { data, error } = await supabase
      .from(config.table)
      .select("*")
      .eq("organization_id", organizationId)
      .eq("archived", true)
      .order("id", { ascending: false });

    if (error) throw error;
    const csv = buildCsv(config.headers, data || []);
    downloadCsv(config.fileName, csv);
    if (statusEl) statusEl.textContent = "Archive downloaded.";
  } catch (error) {
    if (statusEl) statusEl.textContent = error.message || "Archive export failed.";
  }
}

document.getElementById("archive-minor")?.addEventListener("click", () => exportArchive("minor"));
document.getElementById("archive-uniform")?.addEventListener("click", () => exportArchive("uniform"));
document.getElementById("archive-gatepass")?.addEventListener("click", () => exportArchive("gatepass"));
document.getElementById("archive-goodmoral")?.addEventListener("click", () => exportArchive("goodmoral"));
