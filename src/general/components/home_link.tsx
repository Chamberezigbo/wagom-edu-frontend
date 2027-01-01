import { Link } from "react-router-dom";

const PUBLIC_SITE = "https://waths.com.ng";

/** "Return to Home": on the portal domains the public site lives on another domain. */
export default function HomeLink() {
  const host = window.location.hostname;
  if (host.startsWith("admin-portal.") || host.startsWith("portal.")) {
    return <a href={PUBLIC_SITE}>Return to Home</a>;
  }
  return <Link to="/">Return to Home</Link>;
}
