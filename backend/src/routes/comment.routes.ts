import { Router } from "express";
import * as commentController from "../controllers/comment.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { ALL_ROLES, requireRole, workspaceIdFromItem } from "../middleware/role.middleware";
import { asyncHandler } from "../utils/asyncHandler";

// Mounted at /items/:id/comments — Guests may read and post comments (see flows.md #5).
export const itemCommentsRouter = Router({ mergeParams: true });

itemCommentsRouter.use(requireAuth);
itemCommentsRouter.get("/", requireRole(ALL_ROLES, workspaceIdFromItem), asyncHandler(commentController.list));
itemCommentsRouter.post("/", requireRole(ALL_ROLES, workspaceIdFromItem), asyncHandler(commentController.create));
