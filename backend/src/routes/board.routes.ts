import { Request, Router } from "express";
import * as boardController from "../controllers/board.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { ADMIN_ROLES, ALL_ROLES, requireRole, WRITE_ROLES, workspaceIdFromBoard } from "../middleware/role.middleware";
import { asyncHandler } from "../utils/asyncHandler";

// Mounted twice: once nested under /workspaces/:workspaceId/boards, once at /boards/:id.
export const workspaceBoardsRouter = Router({ mergeParams: true });
export const boardRouter = Router();

const workspaceIdFromNested = async (req: Request) => req.params.workspaceId;

workspaceBoardsRouter.use(requireAuth);
workspaceBoardsRouter.get(
  "/",
  requireRole(ALL_ROLES, workspaceIdFromNested),
  asyncHandler(boardController.list)
);
workspaceBoardsRouter.post(
  "/",
  requireRole(WRITE_ROLES, workspaceIdFromNested),
  asyncHandler(boardController.create)
);

boardRouter.use(requireAuth);
boardRouter.get("/:id", requireRole(ALL_ROLES, workspaceIdFromBoard), asyncHandler(boardController.detail));
boardRouter.patch("/:id", requireRole(WRITE_ROLES, workspaceIdFromBoard), asyncHandler(boardController.update));
boardRouter.delete("/:id", requireRole(ADMIN_ROLES, workspaceIdFromBoard), asyncHandler(boardController.remove));
boardRouter.get(
  "/:id/activity",
  requireRole(ALL_ROLES, workspaceIdFromBoard),
  asyncHandler(boardController.activity)
);
