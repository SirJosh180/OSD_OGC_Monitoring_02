const {
  getSupabaseClient,
  getPayload,
  pickEditableFields,
  getRequestUserContext,
  getScopedOrganizationId,
  applyOrganizationScope,
  applyAcademicPeriodScope,
  applyActiveRecordsScope,
  logApiFlow,
  getAcademicPeriodFromPayload,
  ensureRole,
  getErrorStatus,
} = require("../_supabase");

const REQUIRED_FIELDS = ["date", "time_in", "time_out", "name", "sr_code", "course", "sex", "purpose"];

module.exports = async (req, res) => {
  try {
    const context = await getRequestUserContext(req);
    const supabase = getSupabaseClient();
    const scopedOrganizationId = getScopedOrganizationId(req, context);

    if (req.method === "GET") {
      let goodMoralQuery = supabase
        .from("good_moral")
        .select("*")
        .order("date", { ascending: false })
        .order("id", { ascending: false });
      goodMoralQuery = applyOrganizationScope(goodMoralQuery, scopedOrganizationId);
      goodMoralQuery = applyAcademicPeriodScope(goodMoralQuery, req.query);
      goodMoralQuery = applyActiveRecordsScope(goodMoralQuery);
      const { data: goodMoral, error: goodError } = await goodMoralQuery;
      if (goodError) return res.status(500).json({ error: goodError.message });

      let minorQuery = supabase.from("minor_offenses").select("sr_code");
      minorQuery = applyOrganizationScope(minorQuery, scopedOrganizationId);
      const { data: minorData, error: minorError } = await minorQuery;
      if (minorError) return res.status(500).json({ error: minorError.message });

      let majorQuery = supabase.from("major_offenses").select("sr_code");
      majorQuery = applyOrganizationScope(majorQuery, scopedOrganizationId);
      const { data: majorData, error: majorError } = await majorQuery;
      if (majorError) return res.status(500).json({ error: majorError.message });

      const codeSet = new Set(
        [...(minorData || []), ...(majorData || [])].map((item) => String(item.sr_code || "").trim().toLowerCase())
      );
      const enriched = (goodMoral || []).map((record) => ({
        ...record,
        has_minor_offense: codeSet.has(String(record.sr_code || "").trim().toLowerCase()) ? 1 : 0,
      }));

      logApiFlow("good_moral.GET", {
        organizationId: scopedOrganizationId || null,
        academicYear: String(req?.query?.academic_year || "").trim() || null,
        semester: String(req?.query?.semester || "").trim() || null,
        rowCount: enriched.length,
      });

      return res.status(200).json(enriched);
    }

    if (req.method === "POST") {
      ensureRole(context, ["coordinator"]);
      const payload = getPayload(req);
      const missing = REQUIRED_FIELDS.filter((field) => !payload[field]);
      if (missing.length) return res.status(400).json({ error: `Missing fields: ${missing.join(", ")}` });

      const safePayload = pickEditableFields("good_moral", payload);
      const academicPeriod = getAcademicPeriodFromPayload(payload);
      if (!academicPeriod) {
        return res.status(400).json({ error: "Missing or invalid academic_year/semester." });
      }

      logApiFlow("good_moral.POST.payload", {
        organizationId: context.organizationId,
        fields: Object.keys(safePayload),
      });

      const { data, error } = await supabase
        .from("good_moral")
        .insert({
          ...safePayload,
          academic_year: academicPeriod.academicYear,
          semester: academicPeriod.semester,
          organization_id: context.organizationId,
          archived: false,
        })
        .select("*")
        .single();
      if (error) return res.status(500).json({ error: error.message });

      logApiFlow("good_moral.POST.inserted", {
        id: data?.id || null,
        organizationId: data?.organization_id || context.organizationId,
      });

      return res.status(201).json({ id: data.id, record: data });
    }

    return res.status(405).json({ error: "Method not allowed." });
  } catch (error) {
    return res.status(getErrorStatus(error)).json({ error: error.message });
  }
};
