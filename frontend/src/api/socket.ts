import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export const connectSocket = (token: string): Socket => {
  socket?.disconnect();
  socket = io(import.meta.env.VITE_API_URL, { auth: { token } });
  return socket;
};

export const disconnectSocket = () => {
  socket?.disconnect();
  socket = null;
};

export const getSocket = (): Socket | null => socket;

export const joinBoardRoom = (boardId: string) => socket?.emit("board:join", boardId);
export const leaveBoardRoom = (boardId: string) => socket?.emit("board:leave", boardId);
