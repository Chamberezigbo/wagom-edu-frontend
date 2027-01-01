import { getSecureItem } from "../utils/secureStorage";

/** Reads `exp` of a JWT without verifying it (the backend verifies). */
function isExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp === "number" && payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

/** The admin's login token, saved by the admin login (see auth.slice). */
export function getAdminToken(): string | null {
  const token = getSecureItem("token");
  if (typeof token !== "string" || !token || isExpired(token)) return null;
  return token;
}
