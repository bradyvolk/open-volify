import { Link } from "react-router";
import { authClient } from "@/lib/auth-client";
import { paths } from "@/lib/paths";
import { UserProfileMenu } from "@/components/auth/user-profile-menu";
import { SidebarTrigger } from "@/components/ui/sidebar";

import logoSmall from "@/assets/open-volify-icon-large.svg";

export function PlatformTopNav() {
  const { data } = authClient.useSession();
  const user = data?.user;

  return (
    <header className="flex h-(--header-height) shrink-0 items-center justify-between border-b bg-background px-4">
      <div className="flex items-center gap-2">
        <SidebarTrigger />
        <Link to={paths.projects} className="flex items-center gap-2">
          <img src={logoSmall} alt="OpenVolify" className="h-8 w-auto" />
        </Link>
      </div>
      {user && <UserProfileMenu user={user} />}
    </header>
  );
}
