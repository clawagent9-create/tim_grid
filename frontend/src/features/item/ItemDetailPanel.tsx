import { FormEvent, useState } from "react";
import { useAddComment, useComments } from "../../api/hooks/useComments";
import { Button } from "../../components/Button";
import type { BoardDetail } from "../../api/types";

interface ItemDetailPanelProps {
  itemId: string;
  board: BoardDetail;
  onClose: () => void;
}

export const ItemDetailPanel = ({ itemId, board, onClose }: ItemDetailPanelProps) => {
  const item = board.groups.flatMap((g) => g.items).find((i) => i.id === itemId);
  const { data: comments, isLoading } = useComments(itemId);
  const addComment = useAddComment(itemId);
  const [body, setBody] = useState("");

  if (!item) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    await addComment.mutateAsync(body.trim());
    setBody("");
  };

  return (
    <div className="item-detail-overlay" onClick={onClose}>
      <aside className="item-detail-panel" onClick={(e) => e.stopPropagation()}>
        <header className="item-detail-header">
          <h2>{item.name}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>

        <dl className="item-detail-fields">
          {board.columns.map((column) => (
            <div key={column.id} className="item-detail-field">
              <dt>{column.name}</dt>
              <dd>{String(item.values[column.id] ?? "—")}</dd>
            </div>
          ))}
        </dl>

        <section className="item-comments">
          <h3>Comments</h3>
          {isLoading && <p>Loading comments...</p>}
          <ul className="comment-list">
            {comments?.map((comment) => (
              <li key={comment.id} className="comment">
                <strong>{comment.user.displayName}</strong>
                <p>{comment.body}</p>
                <time>{new Date(comment.createdAt).toLocaleString()}</time>
              </li>
            ))}
          </ul>

          <form className="comment-form" onSubmit={handleSubmit}>
            <textarea
              placeholder="Write a comment..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
            <Button type="submit" disabled={addComment.isPending}>
              Comment
            </Button>
          </form>
        </section>
      </aside>
    </div>
  );
};
