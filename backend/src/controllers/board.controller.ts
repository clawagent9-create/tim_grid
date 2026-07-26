import { Request, Response } from "express";
import { z } from "zod";
import * as boardService from "../services/board.service";

const createSchema = z.object({ name: z.string().min(1) });
const updateSchema = z.object({ name: z.string().min(1).optional() });

export const list = async (req: Request, res: Response) => {
  const boards = await boardService.listBoardsForWorkspace(req.params.workspaceId);
  res.json({ boards });
};

export const create = async (req: Request, res: Response) => {
  const { name } = createSchema.parse(req.body);
  const board = await boardService.createBoard(req.params.workspaceId, req.user!.id, name);
  res.status(201).json({ board });
};

export const detail = async (req: Request, res: Response) => {
  const board = await boardService.getBoardDetail(req.params.id);
  res.json(board);
};

export const update = async (req: Request, res: Response) => {
  const data = updateSchema.parse(req.body);
  const board = await boardService.updateBoard(req.params.id, data);
  res.json({ board });
};

export const remove = async (req: Request, res: Response) => {
  await boardService.deleteBoard(req.params.id);
  res.status(204).send();
};

export const activity = async (req: Request, res: Response) => {
  const entries = await boardService.listActivity(req.params.id);
  res.json({ entries });
};
