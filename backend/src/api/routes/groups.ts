import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { httpErrors } from "@fastify/sensible";
import { z } from "zod";
import { authenticate, can } from "../../lib/auth-middleware";
import {
  CreateGroupSchema,
  UpdateGroupSchema,
  GroupQuerySchema,
  GroupParamsSchema,
  GroupMemberParamsSchema,
  GroupResponseSchema,
} from "@shared/schemas/group";
import { ContactResponseSchema } from "@shared/schemas/contact";
import {
  listGroups,
  createGroup,
  getGroupById,
  updateGroup,
  deleteGroup,
  listGroupMembers,
  addGroupMember,
  removeGroupMember,
} from "../controllers/groupsController";

export default async function groupsRoutes(fastify: FastifyInstance) {
  const app = fastify.withTypeProvider<ZodTypeProvider>();

  app.get(
    "/",
    {
      preValidation: [authenticate, can({ group: ["read"] })],
      schema: {
        querystring: GroupQuerySchema,
        response: { 200: z.array(GroupResponseSchema) },
      },
    },
    async (request) => {
      return listGroups(request.query);
    },
  );

  app.post(
    "/",
    {
      preValidation: [authenticate, can({ group: ["create"] })],
      schema: {
        body: CreateGroupSchema,
        response: { 201: GroupResponseSchema },
      },
    },
    async (request, reply) => {
      const result = await createGroup(request.body);
      return reply.status(201).send(result);
    },
  );

  app.get(
    "/:id",
    {
      preValidation: [authenticate, can({ group: ["read"] })],
      schema: {
        params: GroupParamsSchema,
        response: { 200: GroupResponseSchema },
      },
    },
    async (request) => {
      const result = await getGroupById(request.params.id);
      if (!result) throw httpErrors.notFound("Group not found");
      return result;
    },
  );

  app.patch(
    "/:id",
    {
      preValidation: [authenticate, can({ group: ["update"] })],
      schema: {
        params: GroupParamsSchema,
        body: UpdateGroupSchema,
        response: { 200: GroupResponseSchema },
      },
    },
    async (request) => {
      const result = await updateGroup(request.params.id, request.body);
      if (!result) throw httpErrors.notFound("Group not found");
      return result;
    },
  );

  app.delete(
    "/:id",
    {
      preValidation: [authenticate, can({ group: ["delete"] })],
      schema: {
        params: GroupParamsSchema,
      },
    },
    async (request, reply) => {
      await deleteGroup(request.params.id);
      return reply.status(204).send();
    },
  );

  app.get(
    "/:id/members",
    {
      preValidation: [authenticate, can({ group: ["read"], contact: ["read"] })],
      schema: {
        params: GroupParamsSchema,
        response: { 200: z.array(ContactResponseSchema) },
      },
    },
    async (request) => {
      if (!(await getGroupById(request.params.id))) throw httpErrors.notFound("Group not found");
      return listGroupMembers(request.params.id);
    },
  );

  app.put(
    "/:id/members/:contactId",
    {
      preValidation: [authenticate, can({ group: ["update"] })],
      schema: {
        params: GroupMemberParamsSchema,
      },
    },
    async (request, reply) => {
      if (!(await getGroupById(request.params.id))) throw httpErrors.notFound("Group not found");
      await addGroupMember(request.params.id, request.params.contactId);
      return reply.status(204).send();
    },
  );

  app.delete(
    "/:id/members/:contactId",
    {
      preValidation: [authenticate, can({ group: ["update"] })],
      schema: {
        params: GroupMemberParamsSchema,
      },
    },
    async (request, reply) => {
      await removeGroupMember(request.params.id, request.params.contactId);
      return reply.status(204).send();
    },
  );
}
