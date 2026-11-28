import { Link, useLocation } from "react-router";
import { Button } from "@/components/ui/button";
import { paths } from "@/lib/paths";
import logoLarge from "@/assets/open-volify-logo-large.png";

const MARKETING_SITE_URL = "https://open-volify.org";

export function GuestTopNav() {
  const { pathname } = useLocation();

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-24 items-center justify-between">
          <a href={MARKETING_SITE_URL} className="flex items-center gap-2">
            <img src={logoLarge} alt="OpenVolify" className="h-10 w-auto" />
          </a>

          <div className="flex min-w-[100px]">
            {pathname !== paths.signIn && (
              <Button variant="outline" className="w-full" asChild>
                <Link to={paths.signIn}>Sign In</Link>
              </Button>
            )}
            {pathname === paths.signIn && (
              <Button variant="outline" className="w-full" asChild>
                <Link to={paths.signUp}>Sign Up</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
