const {
  getSupabaseClient,
  hasServiceRolePrivileges,
  getPayload,
  getRequestUserContext,
  ensureRole,
  getErrorStatus,
} = require("../_supabase");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  try {
    const requester = await getRequestUserContext(req);
    ensureRole(requester, ["admin"]);

    // Without the service role key the Auth user cannot be removed, and deleting only the
    // profile row would leave a login that still works. Refuse instead of half-deleting.
    if (!hasServiceRolePrivileges()) {
      return res.status(503).json({
        error:
          "Server admin key is not configured for account deletion. Please set a valid SUPABASE_SERVICE_ROLE_KEY.",
      });
    }

    const supabase = getSupabaseClient();
    const payload = getPayload(req);
    const email = String(payload.email || "").trim();

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const { data: userAccount, error: accountError } = await supabase
      .from("user_accounts")
      .select("user_id, organization_id, role")
      .eq("email", email)
      .single();

    if (accountError || !userAccount) {
      return res.status(404).json({ error: "User account not found." });
    }

    if (userAccount.role === "admin") {
      return res.status(403).json({ error: "The single admin account cannot be deleted." });
    }

    // Delete the Auth user first. user_accounts.user_id references auth.users with
    // ON DELETE CASCADE, so the profile row goes with it.
    if (userAccount.user_id) {
      const { error: authError } = await supabase.auth.admin.deleteUser(userAccount.user_id);
      if (authError) {
        return res.status(500).json({
          error: `Failed to delete the login account; nothing was removed: ${authError.message}`,
        });
      }
    }

    // Covers profiles with no linked Auth user, and databases created without the cascade.
    const { error: dbError } = await supabase.from("user_accounts").delete().eq("email", email);

    if (dbError) {
      return res.status(500).json({
        error: `Login account deleted, but removing the profile row failed: ${dbError.message}`,
      });
    }

    return res.status(200).json({
      success: true,
      message: `User ${email} deleted successfully from both database and authentication`,
    });
  } catch (error) {
    return res.status(getErrorStatus(error)).json({ error: error.message });
  }
};
