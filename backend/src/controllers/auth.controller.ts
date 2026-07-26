import { Request, Response } from "express";
import { z } from "zod";
import * as authService from "../services/auth.service";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  displayName: z.string().min(1),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const toPublicUser = (user: { id: string; email: string; displayName: string }) => ({
  id: user.id,
  email: user.email,
  displayName: user.displayName,
});

export const signup = async (req: Request, res: Response) => {
  const { email, password, displayName } = credentialsSchema.parse(req.body);
  const { user, token } = await authService.signup(email, password, displayName);
  res.status(201).json({ user: toPublicUser(user), token });
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = loginSchema.parse(req.body);
  const { user, token } = await authService.login(email, password);
  res.json({ user: toPublicUser(user), token });
};

export const me = async (req: Request, res: Response) => {
  const user = await authService.getUserById(req.user!.id);
  res.json({ user: toPublicUser(user) });
};
