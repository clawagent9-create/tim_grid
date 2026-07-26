import { Request, Response } from "express";
import { z } from "zod";
import { ColumnType, Prisma } from "@prisma/client";
import * as columnService from "../services/column.service";

const createSchema = z.object({
  name: z.string().min(1),
  type: z.nativeEnum(ColumnType),
  config: z.record(z.unknown()).optional(),
});

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  config: z.record(z.unknown()).optional(),
  position: z.number().int().optional(),
});

export const create = async (req: Request, res: Response) => {
  const { name, type, config } = createSchema.parse(req.body);
  const column = await columnService.createColumn(
    req.params.boardId,
    name,
    type,
    (config ?? {}) as Prisma.InputJsonValue
  );
  res.status(201).json({ column });
};

export const update = async (req: Request, res: Response) => {
  const { config, ...rest } = updateSchema.parse(req.body);
  const column = await columnService.updateColumn(req.params.id, {
    ...rest,
    ...(config ? { config: config as Prisma.InputJsonValue } : {}),
  });
  res.json({ column });
};

export const remove = async (req: Request, res: Response) => {
  await columnService.deleteColumn(req.params.id);
  res.status(204).send();
};
