import { and, asc, eq, getTableColumns, ilike } from "drizzle-orm";
import { httpErrors } from "@fastify/sensible";
import db from "../../db/db";
import { group, groupMember } from "../../db/schema/group-schema";
import { contact } from "../../db/schema/contact-schema";
import type { Contact } from "../../db/schema/contact-schema";
import { isForeignKeyViolation, isUniqueViolation } from "../../db/errors";
import type { CreateGroupInput, GroupQuery, GroupResponse } from "@shared/schemas/group";

function selectGroups() {
  return db
    .select({
      ...getTableColumns(group),
      memberCount: db.$count(groupMember, eq(groupMember.groupId, group.id)),
    })
    .from(group);
}

function duplicateNameError(error: unknown): unknown {
  return isUniqueViolation(error)
    ? httpErrors.conflict("A group with this name already exists")
    : error;
}

export async function listGroups(filters: GroupQuery): Promise<GroupResponse[]> {
  return selectGroups()
    .where(filters.search ? ilike(group.name, `%${filters.search}%`) : undefined)
    .orderBy(asc(group.name));
}

export async function getGroupById(id: string): Promise<GroupResponse | undefined> {
  const [result] = await selectGroups().where(eq(group.id, id));
  return result;
}

export async function createGroup(data: CreateGroupInput): Promise<GroupResponse> {
  try {
    const [result] = await db
      .insert(group)
      .values({ id: crypto.randomUUID(), ...data })
      .returning();
    if (!result) throw new Error("Failed to create group");
    return { ...result, memberCount: 0 };
  } catch (error) {
    throw duplicateNameError(error);
  }
}

export async function updateGroup(
  id: string,
  data: Partial<CreateGroupInput>,
): Promise<GroupResponse | undefined> {
  try {
    const [result] = await db.update(group).set(data).where(eq(group.id, id)).returning();
    return result && getGroupById(id);
  } catch (error) {
    throw duplicateNameError(error);
  }
}

export async function deleteGroup(id: string): Promise<void> {
  await db.delete(group).where(eq(group.id, id));
}

export async function listGroupMembers(groupId: string): Promise<Contact[]> {
  return db
    .select(getTableColumns(contact))
    .from(groupMember)
    .innerJoin(contact, eq(contact.id, groupMember.contactId))
    .where(eq(groupMember.groupId, groupId))
    .orderBy(asc(contact.lastName), asc(contact.firstName));
}

export async function addGroupMember(groupId: string, contactId: string): Promise<void> {
  try {
    await db.insert(groupMember).values({ groupId, contactId }).onConflictDoNothing();
  } catch (error) {
    if (isForeignKeyViolation(error)) throw httpErrors.notFound("Contact not found");
    throw error;
  }
}

export async function removeGroupMember(groupId: string, contactId: string): Promise<void> {
  await db
    .delete(groupMember)
    .where(and(eq(groupMember.groupId, groupId), eq(groupMember.contactId, contactId)));
}

export async function listContactGroups(contactId: string): Promise<GroupResponse[]> {
  return selectGroups()
    .innerJoin(groupMember, eq(groupMember.groupId, group.id))
    .where(eq(groupMember.contactId, contactId))
    .orderBy(asc(group.name));
}
