import { NextFunction, Request, Response } from "express";
import { Role } from "@prisma/client";
import { prisma } from "../db/prisma";
import { AppError } from "../utils/AppError";

export const ALL_ROLES: Role[] = [Role.OWNER, Role.ADMIN, Role.MEMBER, Role.GUEST];
export const WRITE_ROLES: Role[] = [Role.OWNER, Role.ADMIN, Role.MEMBER];
export const ADMIN_ROLES: Role[] = [Role.OWNER, Role.ADMIN];

/**
 * Resolves the caller's Membership for the workspace that owns `req.params.workspaceId`
 * (or, when board/group/item scoped routes are used, the workspace derived via `resolveWorkspaceId`)
 * and rejects with 403 unless their role is in `allowedRoles`.
 */
export const requireRole =
  (allowedRoles: Role[], resolveWorkspaceId: (req: Request) => Promise<string>) =>
  async (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError(401, "Not authenticated");
    }

    const workspaceId = await resolveWorkspaceId(req);

    const membership = await prisma.membership.findUnique({
      where: { userId_workspaceId: { userId: req.user.id, workspaceId } },
    });

    if (!membership || !allowedRoles.includes(membership.role)) {
      throw new AppError(403, "You do not have permission to perform this action");
    }

    next();
  };

export const workspaceIdFromBoard = async (req: Request) => {
  const boardId = req.params.boardId ?? req.params.id;
  const board = await prisma.board.findUnique({ where: { id: boardId }, select: { workspaceId: true } });
  if (!board) throw new AppError(404, "Board not found");
  return board.workspaceId;
};

export const workspaceIdFromGroup = async (req: Request) => {
  const groupId = req.params.groupId ?? req.params.id;
  const group = await prisma.groupItem.findUnique({
    where: { id: groupId },
    select: { board: { select: { workspaceId: true } } },
  });
  if (!group) throw new AppError(404, "Group not found");
  return group.board.workspaceId;
};

export const workspaceIdFromColumn = async (req: Request) => {
  const columnId = req.params.id;
  const column = await prisma.columnDef.findUnique({
    where: { id: columnId },
    select: { board: { select: { workspaceId: true } } },
  });
  if (!column) throw new AppError(404, "Column not found");
  return column.board.workspaceId;
};

export const workspaceIdFromItem = async (req: Request) => {
  const itemId = req.params.itemId ?? req.params.id;
  const item = await prisma.item.findUnique({
    where: { id: itemId },
    select: { group: { select: { board: { select: { workspaceId: true } } } } },
  });
  if (!item) throw new AppError(404, "Item not found");
  return item.group.board.workspaceId;
};
