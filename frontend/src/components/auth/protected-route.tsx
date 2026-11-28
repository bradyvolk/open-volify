import { Navigate, Outlet } from "react-router";
import { authClient } from "@/lib/auth-client";
import { paths } from "@/lib/paths";

export function ProtectedRoute() {
  const { data, isPending } = authClient.useSession();
  const user = data?.user;

  if (isPending) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={paths.signIn} replace />;
  }

  return <Outlet />;
}
