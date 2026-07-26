import { ColumnType } from "@prisma/client";
import { prisma } from "../db/prisma";
import { AppError } from "../utils/AppError";
import { logActivity } from "./activity.service";

export const listBoardsForWorkspace = (workspaceId: string) =>
  prisma.board.findMany({ where: { workspaceId }, orderBy: { createdAt: "asc" } });

export const createBoard = (workspaceId: string, userId: string, name: string) =>
  prisma.$transaction(async (tx) => {
    const board = await tx.board.create({ data: { workspaceId, name } });

    await tx.columnDef.create({
      data: {
        boardId: board.id,
        name: "Status",
        type: ColumnType.status,
        position: 0,
        config: {
          options: [
            { label: "Todo", color: "#999999" },
            { label: "In Progress", color: "#f2b01e" },
            { label: "Done", color: "#2ecc71" },
          ],
        },
      },
    });

    await tx.groupItem.create({ data: { boardId: board.id, name: "To Do", position: 0 } });

    await tx.activityLog.create({
      data: { boardId: board.id, userId, action: "board.created", metadata: { name } },
    });

    return board;
  });

export const getBoardDetail = async (boardId: string) => {
  const board = await prisma.board.findUnique({
    where: { id: boardId },
    include: {
      columns: { orderBy: { position: "asc" } },
      groups: {
        orderBy: { position: "asc" },
        include: {
          items: {
            orderBy: { position: "asc" },
            include: { values: true },
          },
        },
      },
    },
  });
  if (!board) throw new AppError(404, "Board not found");

  return {
    id: board.id,
    name: board.name,
    workspaceId: board.workspaceId,
    columns: board.columns,
    groups: board.groups.map((group) => ({
      id: group.id,
      name: group.name,
      position: group.position,
      items: group.items.map((item) => ({
        id: item.id,
        name: item.name,
        position: item.position,
        values: Object.fromEntries(item.values.map((v) => [v.columnId, v.value])),
      })),
    })),
  };
};

export const updateBoard = (boardId: string, data: { name?: string }) =>
  prisma.board.update({ where: { id: boardId }, data });

export const deleteBoard = (boardId: string) => prisma.board.delete({ where: { id: boardId } });

export const listActivity = (boardId: string) =>
  prisma.activityLog.findMany({
    where: { boardId },
    orderBy: { createdAt: "desc" },
    include: { user: { select: { id: true, displayName: true } } },
    take: 100,
  });

export { logActivity };
