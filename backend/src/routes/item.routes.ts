import { Request, Router } from "express";
import * as itemController from "../controllers/item.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { getItemBoardId } from "../services/item.service";
import { prisma } from "../db/prisma";
import { AppError } from "../utils/AppError";
import { requireRole, WRITE_ROLES, workspaceIdFromGroup, workspaceIdFromItem } from "../middleware/role.middleware";
import { asyncHandler } from "../utils/asyncHandler";

// Mounted twice: once nested under /groups/:groupId/items, once at /items.
export const groupItemsRouter = Router({ mergeParams: true });
export const itemRouter = Router();

const workspaceIdFromFirstBulkItem = async (req: Request) => {
  const itemIds: unknown = req.body?.itemIds;
  if (!Array.isArray(itemIds) || itemIds.length === 0) {
    throw new AppError(400, "itemIds must be a non-empty array");
  }
  const boardId = await getItemBoardId(itemIds[0]);
  const board = await prisma.board.findUnique({ where: { id: boardId }, select: { workspaceId: true } });
  if (!board) throw new AppError(404, "Board not found");
  return board.workspaceId;
};

groupItemsRouter.use(requireAuth);
groupItemsRouter.post(
  "/",
  requireRole(WRITE_ROLES, workspaceIdFromGroup),
  asyncHandler(itemController.create)
);

itemRouter.use(requireAuth);
itemRouter.post(
  "/bulk-update",
  requireRole(WRITE_ROLES, workspaceIdFromFirstBulkItem),
  asyncHandler(itemController.bulkUpdate)
);
itemRouter.patch("/:id", requireRole(WRITE_ROLES, workspaceIdFromItem), asyncHandler(itemController.update));
itemRouter.delete("/:id", requireRole(WRITE_ROLES, workspaceIdFromItem), asyncHandler(itemController.remove));
itemRouter.put(
  "/:id/values/:columnId",
  requireRole(WRITE_ROLES, workspaceIdFromItem),
  asyncHandler(itemController.setValue)
);
