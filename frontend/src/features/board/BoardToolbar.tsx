import type { StatusOption } from "../../api/types";

export type SortOrder = "none" | "name-asc" | "name-desc";

interface BoardToolbarProps {
  view: "table" | "kanban";
  onViewChange: (view: "table" | "kanban") => void;
  search: string;
  onSearchChange: (search: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  statusOptions: StatusOption[];
  sortOrder: SortOrder;
  onSortOrderChange: (order: SortOrder) => void;
}

export const BoardToolbar = ({
  view,
  onViewChange,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  statusOptions,
  sortOrder,
  onSortOrderChange,
}: BoardToolbarProps) => (
  <div className="board-toolbar">
    <input
      className="input toolbar-search"
      placeholder="Search items..."
      value={search}
      onChange={(e) => onSearchChange(e.target.value)}
    />

    <select value={statusFilter} onChange={(e) => onStatusFilterChange(e.target.value)}>
      <option value="">All statuses</option>
      {statusOptions.map((option) => (
        <option key={option.label} value={option.label}>
          {option.label}
        </option>
      ))}
    </select>

    <select value={sortOrder} onChange={(e) => onSortOrderChange(e.target.value as SortOrder)}>
      <option value="none">Sort: default order</option>
      <option value="name-asc">Sort: name A→Z</option>
      <option value="name-desc">Sort: name Z→A</option>
    </select>

    <div className="view-toggle">
      <button className={view === "table" ? "active" : ""} onClick={() => onViewChange("table")}>
        Table
      </button>
      <button className={view === "kanban" ? "active" : ""} onClick={() => onViewChange("kanban")}>
        Kanban
      </button>
    </div>
  </div>
);
