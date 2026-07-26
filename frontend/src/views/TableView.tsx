import { FormEvent, useState } from "react";
import { StatusBadge } from "../components/StatusBadge";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import type { ColumnDef, Group, Item } from "../api/types";

interface TableViewProps {
  groups: Group[];
  columns: ColumnDef[];
  selectedIds: string[];
  onToggleSelect: (itemId: string) => void;
  onSetValue: (itemId: string, columnId: string, value: unknown) => void;
  onOpenItem: (itemId: string) => void;
  onAddItem: (groupId: string, name: string) => void;
  onAddGroup: (name: string) => void;
}

const Cell = ({
  column,
  item,
  onChange,
}: {
  column: ColumnDef;
  item: Item;
  onChange: (value: unknown) => void;
}) => {
  const value = item.values[column.id];

  if (column.type === "status") {
    return (
      <select value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)}>
        <option value="" disabled>
          Set status
        </option>
        {column.config.options?.map((option) => (
          <option key={option.label} value={option.label}>
            {option.label}
          </option>
        ))}
      </select>
    );
  }

  if (column.type === "checkbox") {
    return (
      <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
    );
  }

  if (column.type === "date") {
    return (
      <input type="date" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />
    );
  }

  if (column.type === "number") {
    return (
      <input
        type="number"
        defaultValue={(value as number) ?? ""}
        onBlur={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
      />
    );
  }

  return (
    <input
      type="text"
      defaultValue={(value as string) ?? ""}
      onBlur={(e) => onChange(e.target.value)}
    />
  );
};

export const TableView = ({
  groups,
  columns,
  selectedIds,
  onToggleSelect,
  onSetValue,
  onOpenItem,
  onAddItem,
  onAddGroup,
}: TableViewProps) => {
  const [newGroupName, setNewGroupName] = useState("");
  const [addingItemFor, setAddingItemFor] = useState<string | null>(null);
  const [newItemName, setNewItemName] = useState("");

  const submitNewGroup = (e: FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    onAddGroup(newGroupName.trim());
    setNewGroupName("");
  };

  const submitNewItem = (e: FormEvent, groupId: string) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    onAddItem(groupId, newItemName.trim());
    setNewItemName("");
    setAddingItemFor(null);
  };

  return (
    <div className="table-view">
      {groups.map((group) => (
        <section key={group.id} className="group-section">
          <h2 className="group-title">{group.name}</h2>
          <table className="items-table">
            <thead>
              <tr>
                <th />
                <th>Item</th>
                {columns.map((column) => (
                  <th key={column.id}>{column.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {group.items.map((item) => (
                <tr key={item.id} className={selectedIds.includes(item.id) ? "selected" : ""}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(item.id)}
                      onChange={() => onToggleSelect(item.id)}
                    />
                  </td>
                  <td>
                    <button className="item-name-link" onClick={() => onOpenItem(item.id)}>
                      {item.name}
                    </button>
                  </td>
                  {columns.map((column) => (
                    <td key={column.id}>
                      {column.type === "status" ? (
                        <div className="status-cell">
                          <StatusBadge value={item.values[column.id] as string} options={column.config.options} />
                          <Cell column={column} item={item} onChange={(v) => onSetValue(item.id, column.id, v)} />
                        </div>
                      ) : (
                        <Cell column={column} item={item} onChange={(v) => onSetValue(item.id, column.id, v)} />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          {addingItemFor === group.id ? (
            <form className="add-item-form" onSubmit={(e) => submitNewItem(e, group.id)}>
              <Input
                autoFocus
                placeholder="Item name"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
              />
              <Button type="submit">Add</Button>
              <Button type="button" variant="secondary" onClick={() => setAddingItemFor(null)}>
                Cancel
              </Button>
            </form>
          ) : (
            <button className="add-item-trigger" onClick={() => setAddingItemFor(group.id)}>
              + Add item
            </button>
          )}
        </section>
      ))}

      <form className="add-group-form" onSubmit={submitNewGroup}>
        <Input
          placeholder="New group name"
          value={newGroupName}
          onChange={(e) => setNewGroupName(e.target.value)}
        />
        <Button type="submit">Add group</Button>
      </form>
    </div>
  );
};
