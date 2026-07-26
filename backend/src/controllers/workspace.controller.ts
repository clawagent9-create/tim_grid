import { Request, Response } from "express";
import { z } from "zod";
import { Role } from "@prisma/client";
import * as workspaceService from "../services/workspace.service";

const createSchema = z.object({ name: z.string().min(1) });
const inviteSchema = z.object({ email: z.string().email(), role: z.nativeEnum(Role) });

export const list = async (req: Request, res: Response) => {
  const workspaces = await workspaceService.listWorkspacesForUser(req.user!.id);
  res.json({ workspaces });
};

export const create = async (req: Request, res: Response) => {
  const { name } = createSchema.parse(req.body);
  const workspace = await workspaceService.createWorkspace(req.user!.id, name);
  res.status(201).json({ workspace });
};

export const detail = async (req: Request, res: Response) => {
  const workspace = await workspaceService.getWorkspaceDetail(req.params.id);
  res.json({ workspace });
};

export const invite = async (req: Request, res: Response) => {
  const { email, role } = inviteSchema.parse(req.body);
  const result = await workspaceService.inviteToWorkspace(req.params.id, email, role);
  res.status(201).json(result);
};
