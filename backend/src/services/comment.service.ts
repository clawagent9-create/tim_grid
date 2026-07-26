import { prisma } from "../db/prisma";
import { AppError } from "../utils/AppError";
import { logActivity } from "./activity.service";
import { emitCommentAdded } from "../sockets/board.events";

export const listComments = (itemId: string) =>
  prisma.comment.findMany({
    where: { itemId },
    orderBy: { createdAt: "asc" },
    include: { user: { select: { id: true, displayName: true } } },
  });

export const addComment = async (itemId: string, userId: string, body: string) => {
  const item = await prisma.item.findUnique({
    where: { id: itemId },
    include: { group: { select: { boardId: true } } },
  });
  if (!item) throw new AppError(404, "Item not found");

  const comment = await prisma.comment.create({
    data: { itemId, userId, body },
    include: { user: { select: { id: true, displayName: true } } },
  });

  await logActivity(item.group.boardId, userId, "comment.added", { itemId, commentId: comment.id });
  emitCommentAdded(item.group.boardId, comment);

  return comment;
};
