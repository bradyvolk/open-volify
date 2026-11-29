import { z } from "zod";
import { nameField, shortTextField, optionalEmptyable, nonEmptyPatch } from "./fields";

export const CreateGroupSchema = z.object({
  name: nameField,
  description: optionalEmptyable(shortTextField(500)),
});

export const UpdateGroupSchema = nonEmptyPatch(CreateGroupSchema);

export const GroupQuerySchema = z.object({
  search: shortTextField(200).optional(),
});

export const GroupParamsSchema = z.object({
  id: z.uuid(),
});

export const GroupMemberParamsSchema = z.object({
  id: z.uuid(),
  contactId: z.uuid(),
});

export const GroupResponseSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  description: z.string().nullable(),
  memberCount: z.number().int(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type CreateGroupInput = z.infer<typeof CreateGroupSchema>;
export type UpdateGroupInput = z.infer<typeof UpdateGroupSchema>;
export type GroupQuery = z.infer<typeof GroupQuerySchema>;
export type GroupResponse = z.infer<typeof GroupResponseSchema>;
