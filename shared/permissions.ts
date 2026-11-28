import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements, adminAc } from "better-auth/plugins/admin/access";

const statement = {
  ...defaultStatements,
  contact: ["create", "read", "update", "delete"],
  group: ["create", "read", "update", "delete"],
} as const;

export const ac = createAccessControl(statement);

export type UserRole = "volunteer" | "staff" | "admin";

export const volunteer = ac.newRole({
  contact: ["read"],
  group: ["read"],
});

export const staff = ac.newRole({
  contact: ["create", "read", "update"],
  group: ["create", "read", "update"],
  ...adminAc.statements,
});

export const admin = ac.newRole({
  contact: ["create", "read", "update", "delete"],
  group: ["create", "read", "update", "delete"],
  ...adminAc.statements,
});
