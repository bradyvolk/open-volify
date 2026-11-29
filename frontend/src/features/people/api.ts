import { CreateContactSchema } from "@shared/schemas/contact";
import type { z } from "zod";
import { apiFetch } from "@/lib/api-client";

export type ContactRole = "volunteer" | "staff" | "admin";

export type Contact = {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  pronouns: string | null;
  role: ContactRole;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  country: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateContactInput = z.output<typeof CreateContactSchema>;

export type UpdateContactInput = Partial<CreateContactInput>;

export type ContactFilters = { search?: string; role?: ContactRole };

export const peopleKeys = {
  all: ["people"] as const,
  list: (filters: ContactFilters) => ["people", "list", filters] as const,
  detail: (id: string) => ["people", "detail", id] as const,
};

export async function fetchContacts(filters: ContactFilters): Promise<Contact[]> {
  const params = new URLSearchParams();
  const search = filters.search?.trim();
  if (search) params.set("search", search);
  if (filters.role) params.set("role", filters.role);
  return apiFetch<Contact[]>(`/api/people?${params}`);
}

export async function fetchContact(id: string): Promise<Contact> {
  return apiFetch<Contact>(`/api/people/${id}`);
}

export async function createContact(data: CreateContactInput): Promise<Contact> {
  return apiFetch<Contact>("/api/people", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateContact(id: string, data: UpdateContactInput): Promise<Contact> {
  return apiFetch<Contact>(`/api/people/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteContact(id: string): Promise<void> {
  await apiFetch<void>(`/api/people/${id}`, { method: "DELETE" });
}
