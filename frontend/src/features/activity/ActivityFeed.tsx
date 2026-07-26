import { useActivity } from "../../api/hooks/useActivity";

const describe = (action: string, metadata: Record<string, unknown>): string => {
  switch (action) {
    case "board.created":
      return `created the board "${metadata.name}"`;
    case "item.created":
      return `added item "${metadata.name}"`;
    case "item.value_changed":
      return "updated an item's field";
    case "item.status_changed":
      return `changed status from "${metadata.from ?? "—"}" to "${metadata.to}"`;
    case "item.updated":
      return "updated an item";
    case "item.deleted":
      return "deleted an item";
    case "comment.added":
      return "added a comment";
    case "automation.stub_triggered":
      return "triggered an automation rule (stub)";
    default:
      return action;
  }
};

export const ActivityFeed = ({ boardId }: { boardId: string }) => {
  const { data: entries, isLoading } = useActivity(boardId);

  if (isLoading) return <p className="page-loading">Loading activity...</p>;

  return (
    <ul className="activity-feed">
      {entries?.map((entry) => (
        <li key={entry.id} className="activity-entry">
          <strong>{entry.user.displayName}</strong> {describe(entry.action, entry.metadata)}
          <time>{new Date(entry.createdAt).toLocaleString()}</time>
        </li>
      ))}
    </ul>
  );
};
