import { Server as HttpServer } from "http";
import { Server as SocketIOServer, Socket } from "socket.io";
import { prisma } from "../db/prisma";
import { verifyToken } from "../utils/jwt";

let io: SocketIOServer | undefined;

export const initSocketServer = (httpServer: HttpServer) => {
  io = new SocketIOServer(httpServer, {
    cors: { origin: process.env.CORS_ORIGIN ?? "http://localhost:5173" },
  });

  io.use((socket: Socket, next) => {
    try {
      const token = socket.handshake.auth?.token as string | undefined;
      if (!token) throw new Error("missing token");
      const payload = verifyToken(token);
      socket.data.userId = payload.userId;
      next();
    } catch {
      next(new Error("unauthorized"));
    }
  });

  io.on("connection", (socket: Socket) => {
    socket.on("board:join", async (boardId: string) => {
      const membership = await prisma.membership.findFirst({
        where: {
          userId: socket.data.userId,
          workspace: { boards: { some: { id: boardId } } },
        },
      });
      if (!membership) return;
      socket.join(`board:${boardId}`);
    });

    socket.on("board:leave", (boardId: string) => {
      socket.leave(`board:${boardId}`);
    });
  });

  return io;
};

export const getSocketServer = (): SocketIOServer => {
  if (!io) throw new Error("Socket.io server has not been initialized yet");
  return io;
};
