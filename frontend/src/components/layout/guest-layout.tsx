import { Outlet } from "react-router";
import { GuestTopNav } from "./top-nav/guest-top-nav";

export function GuestLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <GuestTopNav />
      <main className="flex flex-1 flex-col bg-gradient-to-tr from-primary/10 to-background">
        <Outlet />
      </main>
    </div>
  );
}
