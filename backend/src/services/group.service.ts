import { prisma } from "../db/prisma";
import { AppError } from "../utils/AppError";

export const createGroup = async (boardId: string, name: string) => {
  const last = await prisma.groupItem.findFirst({ where: { boardId }, orderBy: { position: "desc" } });
  return prisma.groupItem.create({ data: { boardId, name, position: (last?.position ?? -1) + 1 } });
};

export const updateGroup = async (groupId: string, data: { name?: string; position?: number }) => {
  const group = await prisma.groupItem.findUnique({ where: { id: groupId } });
  if (!group) throw new AppError(404, "Group not found");
  return prisma.groupItem.update({ where: { id: groupId }, data });
};

export const deleteGroup = async (groupId: string) => {
  const group = await prisma.groupItem.findUnique({ where: { id: groupId } });
  if (!group) throw new AppError(404, "Group not found");
  await prisma.groupItem.delete({ where: { id: groupId } });
  return group;
};

export const getGroupBoardId = async (groupId: string) => {
  const group = await prisma.groupItem.findUnique({ where: { id: groupId }, select: { boardId: true } });
  if (!group) throw new AppError(404, "Group not found");
  return group.boardId;
};
