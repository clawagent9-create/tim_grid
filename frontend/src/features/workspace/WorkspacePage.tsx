import { FormEvent, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useCreateBoard, useWorkspace } from "../../api/hooks/useWorkspaces";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { InviteModal } from "./InviteModal";

export const WorkspacePage = () => {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const { data: workspace, isLoading } = useWorkspace(workspaceId);
  const createBoard = useCreateBoard(workspaceId!);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [newBoardName, setNewBoardName] = useState("");
  const [showInvite, setShowInvite] = useState(false);

  const myRole = workspace?.memberships.find((m) => m.user.id === user?.id)?.role;
  const canManage = myRole === "OWNER" || myRole === "ADMIN";
  const canCreateBoard = myRole !== "GUEST";

  const handleCreateBoard = async (e: FormEvent) => {
    e.preventDefault();
    const board = await createBoard.mutateAsync(newBoardName);
    setNewBoardName("");
    navigate(`/boards/${board.id}`);
  };

  if (isLoading || !workspace) return <p className="page-loading">Loading workspace...</p>;

  return (
    <div className="workspace-page">
      <header className="workspace-header">
        <h1>{workspace.name}</h1>
        {canManage && <Button variant="secondary" onClick={() => setShowInvite(true)}>Invite</Button>}
      </header>

      <div className="board-grid">
        {workspace.boards.map((board) => (
          <button key={board.id} className="board-card" onClick={() => navigate(`/boards/${board.id}`)}>
            {board.name}
          </button>
        ))}
      </div>

      {canCreateBoard && (
        <form className="create-board-form" onSubmit={handleCreateBoard}>
          <Input
            placeholder="New board name"
            value={newBoardName}
            onChange={(e) => setNewBoardName(e.target.value)}
            required
          />
          <Button type="submit" disabled={createBoard.isPending}>
            New board
          </Button>
        </form>
      )}

      {showInvite && <InviteModal workspaceId={workspace.id} onClose={() => setShowInvite(false)} />}
    </div>
  );
};
