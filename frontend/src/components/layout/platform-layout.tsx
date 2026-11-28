import { Outlet } from "react-router";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { LeftNav } from "./left-nav/left-nav";
import { PlatformTopNav } from "./top-nav/platform-top-nav";

export function PlatformLayout() {
  return (
    <SidebarProvider className="h-svh flex-col overflow-hidden [--header-height:calc(--spacing(16))]">
      <PlatformTopNav />
      <div className="flex min-h-0 flex-1">
        <LeftNav />
        <SidebarInset className="min-w-0 overflow-y-auto bg-gradient-to-tr from-primary/10 to-background">
          <Outlet />
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
