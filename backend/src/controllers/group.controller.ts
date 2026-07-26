import { Request, Response } from "express";
import { z } from "zod";
import * as groupService from "../services/group.service";

const createSchema = z.object({ name: z.string().min(1) });
const updateSchema = z.object({ name: z.string().min(1).optional(), position: z.number().int().optional() });

export const create = async (req: Request, res: Response) => {
  const { name } = createSchema.parse(req.body);
  const group = await groupService.createGroup(req.params.boardId, name);
  res.status(201).json({ group });
};

export const update = async (req: Request, res: Response) => {
  const data = updateSchema.parse(req.body);
  const group = await groupService.updateGroup(req.params.id, data);
  res.json({ group });
};

export const remove = async (req: Request, res: Response) => {
  await groupService.deleteGroup(req.params.id);
  res.status(204).send();
};
