import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

/** Lets only the listed roles reach the routes below it. */
const RoleGuard = ({ roles }: { roles: string[] }) => {
  const role = useSelector((state: { auth: { user: { role: string } | null } }) => state.auth.user?.role);
  if (!role || !roles.includes(role)) return <Navigate to="/dashboard/news" replace />;
  return <Outlet />;
};

export default RoleGuard;
