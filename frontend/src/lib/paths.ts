export const paths = {
  signIn: "/sign-in",
  signUp: "/sign-up",
  platform: "/platform",
  people: {
    list: "/platform/people",
    new: "/platform/people/new",
    detail: (id: string) => `/platform/people/${id}`,
  },
  groups: {
    list: "/platform/groups",
    new: "/platform/groups/new",
    detail: (id: string) => `/platform/groups/${id}`,
  },
  projects: "/platform/projects",
  organizations: "/platform/organizations",
};
