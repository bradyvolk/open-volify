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
import "./index.css";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/sign-in" replace />} />

        <Route element={<GuestLayout />}>
          <Route path="/sign-in" element={<SignIn />} />
          <Route path="/sign-up" element={<SignUp />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/platform" element={<PlatformLayout />}>
            <Route path="people" element={<PeoplePage />} />
            <Route path="people/new" element={<PeopleNewPage />} />
            <Route path="people/:id" element={<PeopleDetailPage />} />
            <Route path="groups" element={<GroupsPage />} />
            <Route path="groups/new" element={<GroupsNewPage />} />
            <Route path="groups/:id" element={<GroupsDetailPage />} />
            <Route path="projects" element={<Projects />} />
            <Route path="organizations" element={<Organizations />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
