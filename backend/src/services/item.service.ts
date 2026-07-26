import { Prisma } from "@prisma/client";
import { prisma } from "../db/prisma";
import { AppError } from "../utils/AppError";
import { logActivity } from "./activity.service";
import { emitItemCreated, emitItemDeleted, emitItemUpdated } from "../sockets/board.events";

const getItemContext = async (itemId: string) => {
  const item = await prisma.item.findUnique({
    where: { id: itemId },
    include: { group: { select: { boardId: true } } },
  });
  if (!item) throw new AppError(404, "Item not found");
  return item;
};

const serializeItem = async (itemId: string) => {
  const item = await prisma.item.findUniqueOrThrow({
    where: { id: itemId },
    include: { values: true },
  });
  return {
    id: item.id,
    groupId: item.groupId,
    name: item.name,
    position: item.position,
    values: Object.fromEntries(item.values.map((v) => [v.columnId, v.value])),
  };
};

export const createItem = async (groupId: string, userId: string, name: string) => {
  const group = await prisma.groupItem.findUnique({ where: { id: groupId } });
  if (!group) throw new AppError(404, "Group not found");

  const last = await prisma.item.findFirst({ where: { groupId }, orderBy: { position: "desc" } });
  const item = await prisma.item.create({
    data: { groupId, name, position: (last?.position ?? -1) + 1 },
  });

  await logActivity(group.boardId, userId, "item.created", { itemId: item.id, name });

  const serialized = await serializeItem(item.id);
  emitItemCreated(group.boardId, serialized);
  return serialized;
};

export const updateItem = async (
  itemId: string,
  userId: string,
  data: { name?: string; position?: number; groupId?: string }
) => {
  const item = await getItemContext(itemId);

  await prisma.item.update({ where: { id: itemId }, data });

  await logActivity(item.group.boardId, userId, "item.updated", { itemId, ...data });

  const serialized = await serializeItem(itemId);
  emitItemUpdated(item.group.boardId, serialized);
  return serialized;
};

export const deleteItem = async (itemId: string, userId: string) => {
  const item = await getItemContext(itemId);
  await prisma.item.delete({ where: { id: itemId } });
  await logActivity(item.group.boardId, userId, "item.deleted", { itemId });
  emitItemDeleted(item.group.boardId, itemId);
};

const STATUS_COLUMN_NAME = "Status";

export const setItemValue = async (
  itemId: string,
  columnId: string,
  userId: string,
  value: Prisma.InputJsonValue
) => {
  const item = await getItemContext(itemId);

  const column = await prisma.columnDef.findUnique({ where: { id: columnId } });
  if (!column || column.boardId !== item.group.boardId) {
    throw new AppError(404, "Column not found on this board");
  }

  const previous = await prisma.itemValue.findUnique({
    where: { itemId_columnId: { itemId, columnId } },
  });

  await prisma.itemValue.upsert({
    where: { itemId_columnId: { itemId, columnId } },
    update: { value },
    create: { itemId, columnId, value },
  });

  const isStatusChange = column.name === STATUS_COLUMN_NAME;

  if (isStatusChange) {
    await logActivity(item.group.boardId, userId, "item.status_changed", {
      itemId,
      from: previous?.value ?? null,
      to: value,
    });

    const rule = await prisma.automationRule.findFirst({
      where: { boardId: item.group.boardId, trigger: "on_status_change" },
    });
    if (rule) {
      await logActivity(item.group.boardId, userId, "automation.stub_triggered", {
        ruleId: rule.id,
        itemId,
      });
    }
  } else {
    await logActivity(item.group.boardId, userId, "item.value_changed", { itemId, columnId, value });
  }

  const serialized = await serializeItem(itemId);
  emitItemUpdated(item.group.boardId, serialized);
  return serialized;
};

export const bulkUpdateItems = async (
  itemIds: string[],
  userId: string,
  columnId: string,
  value: Prisma.InputJsonValue
) => {
  const results = [];
  for (const itemId of itemIds) {
    results.push(await setItemValue(itemId, columnId, userId, value));
  }
  return results;
};

export const getItemBoardId = async (itemId: string) => {
  const item = await getItemContext(itemId);
  return item.group.boardId;
};
