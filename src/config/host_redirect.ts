import { redirect } from "react-router-dom";

/**
 * One build serves three domains. The home address of the portal domains goes
 * straight to their login page; every other domain shows the public site.
 */
export function homeLoader() {
  const host = window.location.hostname;
  if (host.startsWith("admin-portal.")) return redirect("/admin/portal");
  if (host.startsWith("portal.")) return redirect("/student/portal/login");
  return null;
}
