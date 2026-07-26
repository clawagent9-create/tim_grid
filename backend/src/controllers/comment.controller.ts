import { Request, Response } from "express";
import { z } from "zod";
import * as commentService from "../services/comment.service";

const createSchema = z.object({ body: z.string().min(1) });

export const list = async (req: Request, res: Response) => {
  const comments = await commentService.listComments(req.params.id);
  res.json({ comments });
};

export const create = async (req: Request, res: Response) => {
  const { body } = createSchema.parse(req.body);
  const comment = await commentService.addComment(req.params.id, req.user!.id, body);
  res.status(201).json({ comment });
};
