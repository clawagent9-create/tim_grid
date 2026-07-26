import { Role } from "@prisma/client";
import { prisma } from "../db/prisma";
import { AppError } from "../utils/AppError";

export const listWorkspacesForUser = (userId: string) =>
  prisma.workspace.findMany({
    where: { memberships: { some: { userId } } },
    orderBy: { createdAt: "asc" },
  });

export const createWorkspace = (ownerId: string, name: string) =>
  prisma.$transaction(async (tx) => {
    const workspace = await tx.workspace.create({ data: { name, ownerId } });
    await tx.membership.create({
      data: { userId: ownerId, workspaceId: workspace.id, role: Role.OWNER },
    });
    return workspace;
  });

export const getWorkspaceDetail = async (workspaceId: string) => {
  const workspace = await prisma.workspace.findUnique({
    where: { id: workspaceId },
    include: {
      boards: { orderBy: { createdAt: "asc" } },
      memberships: { include: { user: { select: { id: true, email: true, displayName: true } } } },
    },
  });
  if (!workspace) throw new AppError(404, "Workspace not found");
  return workspace;
};

export const inviteToWorkspace = async (workspaceId: string, email: string, role: Role) => {
  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (existingUser) {
    const membership = await prisma.membership.upsert({
      where: { userId_workspaceId: { userId: existingUser.id, workspaceId } },
      update: { role },
      create: { userId: existingUser.id, workspaceId, role },
    });
    return { status: "joined" as const, membership };
  }

  const invite = await prisma.pendingInvite.upsert({
    where: { email_workspaceId: { email, workspaceId } },
    update: { role },
    create: { email, workspaceId, role },
  });
  return { status: "pending" as const, invite };
};
