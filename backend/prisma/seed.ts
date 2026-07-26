import { ColumnType, PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 12);

  const owner = await prisma.user.create({
    data: { email: "owner@teamgrid.dev", passwordHash, displayName: "Olivia Owner" },
  });
  const member = await prisma.user.create({
    data: { email: "member@teamgrid.dev", passwordHash, displayName: "Marco Member" },
  });

  const workspace = await prisma.workspace.create({
    data: {
      name: "Acme Inc",
      ownerId: owner.id,
      memberships: {
        create: [
          { userId: owner.id, role: Role.OWNER },
          { userId: member.id, role: Role.MEMBER },
        ],
      },
    },
  });

  const board = await prisma.board.create({
    data: { workspaceId: workspace.id, name: "Product Launch" },
  });

  const statusColumn = await prisma.columnDef.create({
    data: {
      boardId: board.id,
      name: "Status",
      type: ColumnType.status,
      position: 0,
      config: {
        options: [
          { label: "Todo", color: "#999999" },
          { label: "In Progress", color: "#f2b01e" },
          { label: "Done", color: "#2ecc71" },
        ],
      },
    },
  });
  const ownerColumn = await prisma.columnDef.create({
    data: { boardId: board.id, name: "Owner", type: ColumnType.people, position: 1, config: {} },
  });
  const dueDateColumn = await prisma.columnDef.create({
    data: { boardId: board.id, name: "Due Date", type: ColumnType.date, position: 2, config: {} },
  });

  const todoGroup = await prisma.groupItem.create({
    data: { boardId: board.id, name: "To Do", position: 0 },
  });
  const inProgressGroup = await prisma.groupItem.create({
    data: { boardId: board.id, name: "In Progress", position: 1 },
  });
  const doneGroup = await prisma.groupItem.create({
    data: { boardId: board.id, name: "Done", position: 2 },
  });

  const items = [
    { group: todoGroup, name: "Draft press release", status: "Todo" },
    { group: todoGroup, name: "Line up launch partners", status: "Todo" },
    { group: inProgressGroup, name: "Build landing page", status: "In Progress" },
    { group: doneGroup, name: "Finalize pricing", status: "Done" },
  ];

  for (const [index, { group, name, status }] of items.entries()) {
    const item = await prisma.item.create({
      data: { groupId: group.id, name, position: index },
    });
    await prisma.itemValue.create({
      data: { itemId: item.id, columnId: statusColumn.id, value: status },
    });
    await prisma.itemValue.create({
      data: { itemId: item.id, columnId: ownerColumn.id, value: owner.id },
    });
    await prisma.itemValue.create({
      data: { itemId: item.id, columnId: dueDateColumn.id, value: "2026-08-15" },
    });
  }

  await prisma.activityLog.create({
    data: { boardId: board.id, userId: owner.id, action: "board.created", metadata: { name: board.name } },
  });

  console.log("Seed complete.");
  console.log("Login as owner@teamgrid.dev / password123 or member@teamgrid.dev / password123");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
