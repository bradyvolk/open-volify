import { BrowserRouter } from "react-router-dom";
import { Routes, Route, Navigate } from "react-router";
import { GuestLayout } from "@/components/layout/guest-layout";
import { PlatformLayout } from "@/components/layout/platform-layout";
import { SignIn } from "@/pages/sign-in";
import { SignUp } from "@/pages/sign-up";
import { Projects } from "@/pages/projects";
import { Organizations } from "@/pages/organizations";
import { PeoplePage } from "@/features/people/pages/people-page";
import { PeopleNewPage } from "@/features/people/pages/people-new-page";
import { PeopleDetailPage } from "@/features/people/pages/people-detail-page";
import { GroupsPage } from "@/features/groups/pages/groups-page";
import { GroupsNewPage } from "@/features/groups/pages/groups-new-page";
import { GroupsDetailPage } from "@/features/groups/pages/groups-detail-page";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { paths } from "@/lib/paths";
import "./index.css";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to={paths.signIn} replace />} />

        <Route element={<GuestLayout />}>
          <Route path={paths.signIn} element={<SignIn />} />
          <Route path={paths.signUp} element={<SignUp />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path={paths.platform} element={<PlatformLayout />}>
            <Route path={paths.people.list} element={<PeoplePage />} />
            <Route path={paths.people.new} element={<PeopleNewPage />} />
            <Route path={paths.people.detail(":id")} element={<PeopleDetailPage />} />
            <Route path={paths.groups.list} element={<GroupsPage />} />
            <Route path={paths.groups.new} element={<GroupsNewPage />} />
            <Route path={paths.groups.detail(":id")} element={<GroupsDetailPage />} />
            <Route path={paths.projects} element={<Projects />} />
            <Route path={paths.organizations} element={<Organizations />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
