import { Request, Router } from "express";
import * as workspaceController from "../controllers/workspace.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { ADMIN_ROLES, ALL_ROLES, requireRole } from "../middleware/role.middleware";
import { asyncHandler } from "../utils/asyncHandler";

export const workspaceRouter = Router();

const idParamAsWorkspaceId = async (req: Request) => req.params.id;

workspaceRouter.use(requireAuth);

workspaceRouter.get("/", asyncHandler(workspaceController.list));
workspaceRouter.post("/", asyncHandler(workspaceController.create));
workspaceRouter.get("/:id", requireRole(ALL_ROLES, idParamAsWorkspaceId), asyncHandler(workspaceController.detail));
workspaceRouter.post(
  "/:id/invite",
  requireRole(ADMIN_ROLES, idParamAsWorkspaceId),
  asyncHandler(workspaceController.invite)
);
