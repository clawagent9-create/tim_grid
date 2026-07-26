import { Prisma } from "@prisma/client";
import { prisma } from "../db/prisma";
import { emitBoardActivity } from "../sockets/board.events";

export const logActivity = async (
  boardId: string,
  userId: string,
  action: string,
  metadata: Record<string, unknown> = {}
) => {
  const entry = await prisma.activityLog.create({
    data: { boardId, userId, action, metadata: metadata as Prisma.InputJsonValue },
  });
  emitBoardActivity(boardId, entry);
  return entry;
};
