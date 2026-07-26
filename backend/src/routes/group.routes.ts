import { Router } from "express";
import * as groupController from "../controllers/group.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { requireRole, WRITE_ROLES, workspaceIdFromBoard, workspaceIdFromGroup } from "../middleware/role.middleware";
import { asyncHandler } from "../utils/asyncHandler";

// Mounted twice: once nested under /boards/:boardId/groups, once at /groups/:id.
export const boardGroupsRouter = Router({ mergeParams: true });
export const groupRouter = Router();

boardGroupsRouter.use(requireAuth);
boardGroupsRouter.post(
  "/",
  requireRole(WRITE_ROLES, workspaceIdFromBoard),
  asyncHandler(groupController.create)
);

groupRouter.use(requireAuth);
groupRouter.patch("/:id", requireRole(WRITE_ROLES, workspaceIdFromGroup), asyncHandler(groupController.update));
groupRouter.delete("/:id", requireRole(WRITE_ROLES, workspaceIdFromGroup), asyncHandler(groupController.remove));
