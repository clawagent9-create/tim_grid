import { Router } from "express";
import * as columnController from "../controllers/column.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { requireRole, WRITE_ROLES, workspaceIdFromBoard, workspaceIdFromColumn } from "../middleware/role.middleware";
import { asyncHandler } from "../utils/asyncHandler";

// Mounted twice: once nested under /boards/:boardId/columns, once at /columns/:id.
export const boardColumnsRouter = Router({ mergeParams: true });
export const columnRouter = Router();

boardColumnsRouter.use(requireAuth);
boardColumnsRouter.post(
  "/",
  requireRole(WRITE_ROLES, workspaceIdFromBoard),
  asyncHandler(columnController.create)
);

columnRouter.use(requireAuth);
columnRouter.patch(
  "/:id",
  requireRole(WRITE_ROLES, workspaceIdFromColumn),
  asyncHandler(columnController.update)
);
columnRouter.delete(
  "/:id",
  requireRole(WRITE_ROLES, workspaceIdFromColumn),
  asyncHandler(columnController.remove)
);
