import { getSocketServer } from "./socket.server";

const room = (boardId: string) => `board:${boardId}`;

export const emitItemCreated = (boardId: string, item: unknown) => {
  getSocketServer().to(room(boardId)).emit("item:created", item);
};

export const emitItemUpdated = (boardId: string, item: unknown) => {
  getSocketServer().to(room(boardId)).emit("item:updated", item);
};

export const emitItemDeleted = (boardId: string, itemId: string) => {
  getSocketServer().to(room(boardId)).emit("item:deleted", { id: itemId });
};

export const emitGroupChanged = (boardId: string, group: unknown) => {
  getSocketServer().to(room(boardId)).emit("group:changed", group);
};

export const emitColumnChanged = (boardId: string, column: unknown) => {
  getSocketServer().to(room(boardId)).emit("column:changed", column);
};

export const emitCommentAdded = (boardId: string, comment: unknown) => {
  getSocketServer().to(room(boardId)).emit("comment:added", comment);
};

export const emitBoardActivity = (boardId: string, entry: unknown) => {
  getSocketServer().to(room(boardId)).emit("board:activity", entry);
};
