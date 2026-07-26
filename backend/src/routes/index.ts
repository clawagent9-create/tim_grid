import { Router } from "express";
import { authRouter } from "./auth.routes";
import { workspaceRouter } from "./workspace.routes";
import { boardRouter, workspaceBoardsRouter } from "./board.routes";
import { boardColumnsRouter, columnRouter } from "./column.routes";
import { boardGroupsRouter, groupRouter } from "./group.routes";
import { groupItemsRouter, itemRouter } from "./item.routes";
import { itemCommentsRouter } from "./comment.routes";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);

apiRouter.use("/workspaces/:workspaceId/boards", workspaceBoardsRouter);
apiRouter.use("/workspaces", workspaceRouter);

apiRouter.use("/boards/:boardId/columns", boardColumnsRouter);
apiRouter.use("/boards/:boardId/groups", boardGroupsRouter);
apiRouter.use("/boards", boardRouter);

apiRouter.use("/columns", columnRouter);

apiRouter.use("/groups/:groupId/items", groupItemsRouter);
apiRouter.use("/groups", groupRouter);

apiRouter.use("/items/:id/comments", itemCommentsRouter);
apiRouter.use("/items", itemRouter);
