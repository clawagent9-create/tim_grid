import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  useBoard,
  useBoardRealtime,
  useBulkUpdateItems,
  useCreateGroup,
  useCreateItem,
  useSetItemValue,
} from "../../api/hooks/useBoard";
import { TableView } from "../../views/TableView";
import { KanbanView } from "../../views/KanbanView";
import { ItemDetailPanel } from "../item/ItemDetailPanel";
import { ActivityFeed } from "../activity/ActivityFeed";
import { BoardToolbar, SortOrder } from "./BoardToolbar";
import { Button } from "../../components/Button";
import type { Group } from "../../api/types";

export const BoardPage = () => {
  const { boardId } = useParams<{ boardId: string }>();
  const { data: board, isLoading } = useBoard(boardId);
  useBoardRealtime(boardId);

  const setItemValue = useSetItemValue(boardId ?? "");
  const createItem = useCreateItem(boardId ?? "");
  const createGroup = useCreateGroup(boardId ?? "");
  const bulkUpdate = useBulkUpdateItems(boardId ?? "");

  const [view, setView] = useState<"table" | "kanban">("table");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("none");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const [bulkStatus, setBulkStatus] = useState("");

  const statusColumn = board?.columns.find((c) => c.type === "status");

  const filteredGroups: Group[] = useMemo(() => {
    if (!board) return [];
    return board.groups.map((group) => {
      let items = group.items.filter((item) =>
        item.name.toLowerCase().includes(search.toLowerCase())
      );
      if (statusFilter && statusColumn) {
        items = items.filter((item) => item.values[statusColumn.id] === statusFilter);
      }
      if (sortOrder === "name-asc") {
        items = [...items].sort((a, b) => a.name.localeCompare(b.name));
      } else if (sortOrder === "name-desc") {
        items = [...items].sort((a, b) => b.name.localeCompare(a.name));
      }
      return { ...group, items };
    });
  }, [board, search, statusFilter, sortOrder, statusColumn]);

  const toggleSelect = (itemId: string) =>
    setSelectedIds((prev) => (prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]));

  const applyBulkStatus = async () => {
    if (!statusColumn || !bulkStatus) return;
    await bulkUpdate.mutateAsync({ itemIds: selectedIds, columnId: statusColumn.id, value: bulkStatus });
    setSelectedIds([]);
    setBulkStatus("");
  };

  if (isLoading || !board) return <p className="page-loading">Loading board...</p>;

  return (
    <div className="board-page">
      <div className="board-main">
        <header className="board-header">
          <h1>{board.name}</h1>
        </header>

        <BoardToolbar
          view={view}
          onViewChange={setView}
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          statusOptions={statusColumn?.config.options ?? []}
          sortOrder={sortOrder}
          onSortOrderChange={setSortOrder}
        />

        {selectedIds.length > 0 && (
          <div className="bulk-action-bar">
            <span>{selectedIds.length} selected</span>
            <select value={bulkStatus} onChange={(e) => setBulkStatus(e.target.value)}>
              <option value="">Set status...</option>
              {statusColumn?.config.options?.map((option) => (
                <option key={option.label} value={option.label}>
                  {option.label}
                </option>
              ))}
            </select>
            <Button onClick={applyBulkStatus} disabled={!bulkStatus}>
              Apply
            </Button>
            <Button variant="secondary" onClick={() => setSelectedIds([])}>
              Clear
            </Button>
          </div>
        )}

        {view === "table" ? (
          <TableView
            groups={filteredGroups}
            columns={board.columns}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelect}
            onSetValue={(itemId, columnId, value) => setItemValue.mutate({ itemId, columnId, value })}
            onOpenItem={setOpenItemId}
            onAddItem={(groupId, name) => createItem.mutate({ groupId, name })}
            onAddGroup={(name) => createGroup.mutate(name)}
          />
        ) : (
          <KanbanView
            items={filteredGroups.flatMap((g) => g.items)}
            statusColumn={statusColumn}
            onSetValue={(itemId, columnId, value) => setItemValue.mutate({ itemId, columnId, value })}
            onOpenItem={setOpenItemId}
          />
        )}
      </div>

      <aside className="board-sidebar">
        <h3>Activity</h3>
        <ActivityFeed boardId={board.id} />
      </aside>

      {openItemId && (
        <ItemDetailPanel itemId={openItemId} board={board} onClose={() => setOpenItemId(null)} />
      )}
    </div>
  );
};
