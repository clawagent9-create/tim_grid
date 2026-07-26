import { ColumnType, Prisma } from "@prisma/client";
import { prisma } from "../db/prisma";
import { AppError } from "../utils/AppError";

export const createColumn = async (
  boardId: string,
  name: string,
  type: ColumnType,
  config: Prisma.InputJsonValue = {}
) => {
  const last = await prisma.columnDef.findFirst({ where: { boardId }, orderBy: { position: "desc" } });
  return prisma.columnDef.create({
    data: { boardId, name, type, config, position: (last?.position ?? -1) + 1 },
  });
};

export const updateColumn = async (
  columnId: string,
  data: { name?: string; config?: Prisma.InputJsonValue; position?: number }
) => {
  const column = await prisma.columnDef.findUnique({ where: { id: columnId } });
  if (!column) throw new AppError(404, "Column not found");
  return prisma.columnDef.update({ where: { id: columnId }, data });
};

export const deleteColumn = async (columnId: string) => {
  const column = await prisma.columnDef.findUnique({ where: { id: columnId } });
  if (!column) throw new AppError(404, "Column not found");
  await prisma.columnDef.delete({ where: { id: columnId } });
  return column;
};

export const getColumnBoardId = async (columnId: string) => {
  const column = await prisma.columnDef.findUnique({ where: { id: columnId }, select: { boardId: true } });
  if (!column) throw new AppError(404, "Column not found");
  return column.boardId;
};
