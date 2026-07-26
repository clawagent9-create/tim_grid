import { DragEvent } from "react";
import type { ColumnDef, Item } from "../api/types";

interface KanbanViewProps {
  items: Item[];
  statusColumn: ColumnDef | undefined;
  onSetValue: (itemId: string, columnId: string, value: unknown) => void;
  onOpenItem: (itemId: string) => void;
}

const UNSET_LANE = "No status";

export const KanbanView = ({ items, statusColumn, onSetValue, onOpenItem }: KanbanViewProps) => {
  if (!statusColumn) {
    return <p className="page-loading">This board has no Status column to group by.</p>;
  }

  const lanes = [...(statusColumn.config.options ?? []).map((o) => o.label), UNSET_LANE];

  const handleDrop = (e: DragEvent<HTMLDivElement>, lane: string) => {
    e.preventDefault();
    const itemId = e.dataTransfer.getData("text/item-id");
    if (!itemId) return;
    onSetValue(itemId, statusColumn.id, lane === UNSET_LANE ? null : lane);
  };

  return (
    <div className="kanban-view">
      {lanes.map((lane) => (
        <div
          key={lane}
          className="kanban-lane"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleDrop(e, lane)}
        >
          <h3 className="kanban-lane-title">{lane}</h3>
          <div className="kanban-cards">
            {items
              .filter((item) => (item.values[statusColumn.id] as string | undefined ?? UNSET_LANE) === lane)
              .map((item) => (
                <div
                  key={item.id}
                  className="kanban-card"
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("text/item-id", item.id)}
                  onClick={() => onOpenItem(item.id)}
                >
                  {item.name}
                </div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
};
