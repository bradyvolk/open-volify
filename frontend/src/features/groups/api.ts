import { CreateGroupSchema } from "@shared/schemas/group";
import type { z } from "zod";
import { apiFetch } from "@/lib/api-client";
import type { Contact } from "@/features/people/api";

export type Group = {
  id: string;
  name: string;
  description: string | null;
  memberCount: number;
  createdAt: string;
  updatedAt: string;
};

export type CreateGroupInput = z.output<typeof CreateGroupSchema>;

export type UpdateGroupInput = Partial<CreateGroupInput>;

export type GroupFilters = { search?: string };

export const groupKeys = {
  all: ["groups"] as const,
  list: (filters: GroupFilters) => ["groups", "list", filters] as const,
  detail: (id: string) => ["groups", "detail", id] as const,
  members: (id: string) => ["groups", "members", id] as const,
  forContact: (contactId: string) => ["groups", "contact", contactId] as const,
};

export async function fetchGroups(filters: GroupFilters): Promise<Group[]> {
  const params = new URLSearchParams();
  const search = filters.search?.trim();
  if (search) params.set("search", search);
  return apiFetch<Group[]>(`/api/groups?${params}`);
}

export async function fetchGroup(id: string): Promise<Group> {
  return apiFetch<Group>(`/api/groups/${id}`);
}

export async function createGroup(data: CreateGroupInput): Promise<Group> {
  return apiFetch<Group>("/api/groups", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateGroup(id: string, data: UpdateGroupInput): Promise<Group> {
  return apiFetch<Group>(`/api/groups/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteGroup(id: string): Promise<void> {
  await apiFetch<void>(`/api/groups/${id}`, { method: "DELETE" });
}

export async function fetchGroupMembers(id: string): Promise<Contact[]> {
  return apiFetch<Contact[]>(`/api/groups/${id}/members`);
}

export async function addGroupMember(id: string, contactId: string): Promise<void> {
  await apiFetch<void>(`/api/groups/${id}/members/${contactId}`, { method: "PUT" });
}

export async function removeGroupMember(id: string, contactId: string): Promise<void> {
  await apiFetch<void>(`/api/groups/${id}/members/${contactId}`, { method: "DELETE" });
}

export async function fetchContactGroups(contactId: string): Promise<Group[]> {
  return apiFetch<Group[]>(`/api/people/${contactId}/groups`);
}
