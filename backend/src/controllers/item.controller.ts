import { Request, Response } from "express";
import { z } from "zod";
import * as itemService from "../services/item.service";

const createSchema = z.object({ name: z.string().min(1) });
const updateSchema = z.object({
  name: z.string().min(1).optional(),
  position: z.number().int().optional(),
  groupId: z.string().uuid().optional(),
});
const setValueSchema = z.object({ value: z.unknown() });
const bulkUpdateSchema = z.object({
  itemIds: z.array(z.string().uuid()).min(1),
  columnId: z.string().uuid(),
  value: z.unknown(),
});

export const create = async (req: Request, res: Response) => {
  const { name } = createSchema.parse(req.body);
  const item = await itemService.createItem(req.params.groupId, req.user!.id, name);
  res.status(201).json({ item });
};

export const update = async (req: Request, res: Response) => {
  const data = updateSchema.parse(req.body);
  const item = await itemService.updateItem(req.params.id, req.user!.id, data);
  res.json({ item });
};

export const remove = async (req: Request, res: Response) => {
  await itemService.deleteItem(req.params.id, req.user!.id);
  res.status(204).send();
};

export const setValue = async (req: Request, res: Response) => {
  const { value } = setValueSchema.parse(req.body);
  const item = await itemService.setItemValue(
    req.params.id,
    req.params.columnId,
    req.user!.id,
    value as never
  );
  res.json({ item });
};

export const bulkUpdate = async (req: Request, res: Response) => {
  const { itemIds, columnId, value } = bulkUpdateSchema.parse(req.body);
  const items = await itemService.bulkUpdateItems(itemIds, req.user!.id, columnId, value as never);
  res.json({ items });
};
