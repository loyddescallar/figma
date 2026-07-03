import { Outlet } from "react-router";
import { UserNavbar } from "./UserNavbar";
import { CignalBot } from "./CignalBot";

export function UserLayout() {
  return (
    <div className="min-h-screen">
      <UserNavbar />
      <Outlet />
      <CignalBot />
    </div>
  );
}