export type Role = "OWNER" | "ADMIN" | "MEMBER" | "GUEST";
export type ColumnType = "status" | "people" | "date" | "text" | "number" | "checkbox" | "dropdown";

export interface User {
  id: string;
  email: string;
  displayName: string;
}

export interface Workspace {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
}

export interface WorkspaceDetail extends Workspace {
  boards: Board[];
  memberships: { id: string; role: Role; user: { id: string; email: string; displayName: string } }[];
}

export interface Board {
  id: string;
  workspaceId: string;
  name: string;
  createdAt: string;
}

export interface StatusOption {
  label: string;
  color: string;
}

export interface ColumnDef {
  id: string;
  boardId: string;
  name: string;
  type: ColumnType;
  position: number;
  config: { options?: StatusOption[] };
}

export interface Item {
  id: string;
  groupId: string;
  name: string;
  position: number;
  values: Record<string, unknown>;
}

export interface Group {
  id: string;
  name: string;
  position: number;
  items: Item[];
}

export interface BoardDetail {
  id: string;
  name: string;
  workspaceId: string;
  columns: ColumnDef[];
  groups: Group[];
}

export interface Comment {
  id: string;
  itemId: string;
  body: string;
  createdAt: string;
  user: { id: string; displayName: string };
}

export interface ActivityEntry {
  id: string;
  boardId: string;
  action: string;
  metadata: Record<string, unknown>;
  createdAt: string;
  user: { id: string; displayName: string };
}
