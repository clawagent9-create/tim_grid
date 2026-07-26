import bcrypt from "bcrypt";
import { prisma } from "../db/prisma";
import { AppError } from "../utils/AppError";
import { signToken } from "../utils/jwt";

const BCRYPT_COST = 12;

export const signup = async (email: string, password: string, displayName: string) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new AppError(409, "An account with that email already exists");

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: { email, passwordHash, displayName },
    });

    const invites = await tx.pendingInvite.findMany({ where: { email } });
    if (invites.length > 0) {
      await tx.membership.createMany({
        data: invites.map((invite) => ({
          userId: created.id,
          workspaceId: invite.workspaceId,
          role: invite.role,
        })),
        skipDuplicates: true,
      });
      await tx.pendingInvite.deleteMany({ where: { email } });
    }

    return created;
  });

  return { user, token: signToken({ userId: user.id }) };
};

export const login = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new AppError(401, "Invalid email or password");

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new AppError(401, "Invalid email or password");

  return { user, token: signToken({ userId: user.id }) };
};

export const getUserById = async (id: string) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new AppError(404, "User not found");
  return user;
};
