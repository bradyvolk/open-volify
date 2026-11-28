import { describe, it, expect, beforeAll, afterAll, afterEach } from "bun:test";
import type { FastifyInstance } from "fastify";
import { inArray } from "drizzle-orm";
import db from "../../db/db";
import { contact } from "../../db/schema/contact-schema";
import { group } from "../../db/schema/group-schema";
import { buildTestServer } from "../helpers/test-server";
import { createAuthedUser, deleteTestUsers } from "../helpers/test-auth";

describe("Groups routes", () => {
  let server: FastifyInstance;
  let admin: Awaited<ReturnType<typeof createAuthedUser>>;
  let staff: Awaited<ReturnType<typeof createAuthedUser>>;
  let volunteer: Awaited<ReturnType<typeof createAuthedUser>>;
  const createdGroupIds: string[] = [];
  const createdContactIds: string[] = [];

  async function createGroup(name = `Group-${crypto.randomUUID()}`) {
    const response = await server.inject({
      method: "POST",
      url: "/api/groups",
      cookies: admin.cookies,
      payload: { name },
    });
    createdGroupIds.push(response.json().id);
    return response.json();
  }

  async function createContact() {
    const response = await server.inject({
      method: "POST",
      url: "/api/people",
      cookies: admin.cookies,
      payload: { firstName: "Pat", lastName: "Lee", role: "volunteer" },
    });
    createdContactIds.push(response.json().id);
    return response.json();
  }

  beforeAll(async () => {
    server = await buildTestServer();
    [admin, staff, volunteer] = await Promise.all([
      createAuthedUser(server, "admin"),
      createAuthedUser(server, "staff"),
      createAuthedUser(server, "volunteer"),
    ]);
  });

  afterEach(async () => {
    const groupIds = createdGroupIds.splice(0);
    if (groupIds.length > 0) await db.delete(group).where(inArray(group.id, groupIds));
    const contactIds = createdContactIds.splice(0);
    if (contactIds.length > 0) await db.delete(contact).where(inArray(contact.id, contactIds));
  });

  afterAll(async () => {
    await deleteTestUsers([admin.user.id, staff.user.id, volunteer.user.id]);
    await server.close();
  });

  describe("without a session", () => {
    it("returns 401 for every route", async () => {
      const id = crypto.randomUUID();
      const contactId = crypto.randomUUID();
      const requests = [
        { method: "GET", url: "/api/groups" },
        { method: "POST", url: "/api/groups", payload: { name: "A" } },
        { method: "GET", url: `/api/groups/${id}` },
        { method: "PATCH", url: `/api/groups/${id}`, payload: { name: "A" } },
        { method: "DELETE", url: `/api/groups/${id}` },
        { method: "GET", url: `/api/groups/${id}/members` },
        { method: "PUT", url: `/api/groups/${id}/members/${contactId}` },
        { method: "DELETE", url: `/api/groups/${id}/members/${contactId}` },
        { method: "GET", url: `/api/people/${contactId}/groups` },
      ] as const;

      for (const request of requests) {
        const response = await server.inject(request);
        expect(response.statusCode).toBe(401);
      }
    });
  });

  describe("permissions", () => {
    it("forbids a volunteer from creating a group", async () => {
      const name = `NoCreate-${crypto.randomUUID()}`;
      const response = await server.inject({
        method: "POST",
        url: "/api/groups",
        cookies: volunteer.cookies,
        payload: { name },
      });
      expect(response.statusCode).toBe(403);

      const list = await server.inject({
        method: "GET",
        url: `/api/groups?search=${name}`,
        cookies: admin.cookies,
      });
      expect(list.json()).toHaveLength(0);
    });

    it("forbids a volunteer from adding a member", async () => {
      const created = await createGroup();
      const member = await createContact();

      const response = await server.inject({
        method: "PUT",
        url: `/api/groups/${created.id}/members/${member.id}`,
        cookies: volunteer.cookies,
      });
      expect(response.statusCode).toBe(403);

      const members = await server.inject({
        method: "GET",
        url: `/api/groups/${created.id}/members`,
        cookies: admin.cookies,
      });
      expect(members.json()).toHaveLength(0);
    });

    it("forbids staff from deleting a group", async () => {
      const created = await createGroup();

      const response = await server.inject({
        method: "DELETE",
        url: `/api/groups/${created.id}`,
        cookies: staff.cookies,
      });
      expect(response.statusCode).toBe(403);

      const stillThere = await server.inject({
        method: "GET",
        url: `/api/groups/${created.id}`,
        cookies: admin.cookies,
      });
      expect(stillThere.statusCode).toBe(200);
    });

    it("allows a volunteer to read groups and members", async () => {
      const created = await createGroup();

      const list = await server.inject({
        method: "GET",
        url: "/api/groups",
        cookies: volunteer.cookies,
      });
      expect(list.statusCode).toBe(200);

      const members = await server.inject({
        method: "GET",
        url: `/api/groups/${created.id}/members`,
        cookies: volunteer.cookies,
      });
      expect(members.statusCode).toBe(200);
    });
  });

  describe("validation", () => {
    it("returns 400 when the name is missing or blank", async () => {
      const missing = await server.inject({
        method: "POST",
        url: "/api/groups",
        cookies: admin.cookies,
        payload: {},
      });
      expect(missing.statusCode).toBe(400);

      const blank = await server.inject({
        method: "POST",
        url: "/api/groups",
        cookies: admin.cookies,
        payload: { name: "   " },
      });
      expect(blank.statusCode).toBe(400);
    });

    it("returns 400 for a non-uuid group or contact id", async () => {
      const group = await server.inject({
        method: "GET",
        url: "/api/groups/not-a-uuid",
        cookies: admin.cookies,
      });
      expect(group.statusCode).toBe(400);

      const created = await createGroup();
      const member = await server.inject({
        method: "PUT",
        url: `/api/groups/${created.id}/members/not-a-uuid`,
        cookies: admin.cookies,
      });
      expect(member.statusCode).toBe(400);
    });

    it("clears the description to null when patched with an empty string", async () => {
      const created = await createGroup();
      await server.inject({
        method: "PATCH",
        url: `/api/groups/${created.id}`,
        cookies: admin.cookies,
        payload: { description: "Weekend crew" },
      });

      const patched = await server.inject({
        method: "PATCH",
        url: `/api/groups/${created.id}`,
        cookies: admin.cookies,
        payload: { description: "" },
      });
      expect(patched.statusCode).toBe(200);
      expect(patched.json().description).toBeNull();
    });
  });

  describe("conflicts and missing records", () => {
    it("returns 409 when a group name is already in use", async () => {
      const name = `Dupe-${crypto.randomUUID()}`;
      await createGroup(name);

      const second = await server.inject({
        method: "POST",
        url: "/api/groups",
        cookies: admin.cookies,
        payload: { name },
      });
      expect(second.statusCode).toBe(409);

      const other = await createGroup();
      const renamed = await server.inject({
        method: "PATCH",
        url: `/api/groups/${other.id}`,
        cookies: admin.cookies,
        payload: { name },
      });
      expect(renamed.statusCode).toBe(409);
    });

    it("returns 404 when adding a member to a missing group or a missing contact", async () => {
      const member = await createContact();
      const missingGroup = await server.inject({
        method: "PUT",
        url: `/api/groups/${crypto.randomUUID()}/members/${member.id}`,
        cookies: admin.cookies,
      });
      expect(missingGroup.statusCode).toBe(404);

      const created = await createGroup();
      const missingContact = await server.inject({
        method: "PUT",
        url: `/api/groups/${created.id}/members/${crypto.randomUUID()}`,
        cookies: admin.cookies,
      });
      expect(missingContact.statusCode).toBe(404);
    });
  });

  describe("CRUD happy path", () => {
    it("creates, reads, updates, and deletes a group", async () => {
      const create = await server.inject({
        method: "POST",
        url: "/api/groups",
        cookies: admin.cookies,
        payload: { name: `Board-${crypto.randomUUID()}`, description: "Board of directors" },
      });
      expect(create.statusCode).toBe(201);
      const created = create.json();
      createdGroupIds.push(created.id);
      expect(created.memberCount).toBe(0);

      const read = await server.inject({
        method: "GET",
        url: `/api/groups/${created.id}`,
        cookies: admin.cookies,
      });
      expect(read.statusCode).toBe(200);
      expect(read.json().description).toBe("Board of directors");

      const update = await server.inject({
        method: "PATCH",
        url: `/api/groups/${created.id}`,
        cookies: admin.cookies,
        payload: { description: "Updated" },
      });
      expect(update.statusCode).toBe(200);
      expect(update.json().description).toBe("Updated");
      expect(update.json().name).toBe(created.name);

      const del = await server.inject({
        method: "DELETE",
        url: `/api/groups/${created.id}`,
        cookies: admin.cookies,
      });
      expect(del.statusCode).toBe(204);

      const afterDelete = await server.inject({
        method: "GET",
        url: `/api/groups/${created.id}`,
        cookies: admin.cookies,
      });
      expect(afterDelete.statusCode).toBe(404);
    });
  });

  describe("membership", () => {
    it("adds, lists, and removes members", async () => {
      const created = await createGroup();
      const member = await createContact();
      const memberUrl = `/api/groups/${created.id}/members/${member.id}`;

      const add = await server.inject({ method: "PUT", url: memberUrl, cookies: staff.cookies });
      expect(add.statusCode).toBe(204);

      const addAgain = await server.inject({
        method: "PUT",
        url: memberUrl,
        cookies: staff.cookies,
      });
      expect(addAgain.statusCode).toBe(204);

      const members = await server.inject({
        method: "GET",
        url: `/api/groups/${created.id}/members`,
        cookies: admin.cookies,
      });
      expect(members.json().map((c: { id: string }) => c.id)).toEqual([member.id]);

      const read = await server.inject({
        method: "GET",
        url: `/api/groups/${created.id}`,
        cookies: admin.cookies,
      });
      expect(read.json().memberCount).toBe(1);

      const contactGroups = await server.inject({
        method: "GET",
        url: `/api/people/${member.id}/groups`,
        cookies: admin.cookies,
      });
      expect(contactGroups.json().map((g: { id: string }) => g.id)).toEqual([created.id]);

      const remove = await server.inject({
        method: "DELETE",
        url: memberUrl,
        cookies: staff.cookies,
      });
      expect(remove.statusCode).toBe(204);

      const afterRemove = await server.inject({
        method: "GET",
        url: `/api/groups/${created.id}/members`,
        cookies: admin.cookies,
      });
      expect(afterRemove.json()).toHaveLength(0);
    });

    it("drops memberships when the contact is deleted", async () => {
      const created = await createGroup();
      const member = await createContact();
      await server.inject({
        method: "PUT",
        url: `/api/groups/${created.id}/members/${member.id}`,
        cookies: admin.cookies,
      });

      await server.inject({
        method: "DELETE",
        url: `/api/people/${member.id}`,
        cookies: admin.cookies,
      });

      const read = await server.inject({
        method: "GET",
        url: `/api/groups/${created.id}`,
        cookies: admin.cookies,
      });
      expect(read.json().memberCount).toBe(0);
    });

    it("returns 404 for the groups of a missing contact", async () => {
      const response = await server.inject({
        method: "GET",
        url: `/api/people/${crypto.randomUUID()}/groups`,
        cookies: admin.cookies,
      });
      expect(response.statusCode).toBe(404);
    });
  });
});
