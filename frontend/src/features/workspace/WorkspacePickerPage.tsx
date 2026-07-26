import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCreateWorkspace, useWorkspaces } from "../../api/hooks/useWorkspaces";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";

export const WorkspacePickerPage = () => {
  const { data: workspaces, isLoading } = useWorkspaces();
  const createWorkspace = useCreateWorkspace();
  const [name, setName] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (workspaces?.length === 1) {
      navigate(`/workspaces/${workspaces[0].id}`, { replace: true });
    }
  }, [workspaces, navigate]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const workspace = await createWorkspace.mutateAsync(name);
    navigate(`/workspaces/${workspace.id}`);
  };

  if (isLoading) return <p className="page-loading">Loading workspaces...</p>;
  if (workspaces?.length === 1) return null;

  return (
    <div className="workspace-picker">
      <h1>Your workspaces</h1>
      <ul className="workspace-list">
        {workspaces?.map((workspace) => (
          <li key={workspace.id}>
            <button className="workspace-list-item" onClick={() => navigate(`/workspaces/${workspace.id}`)}>
              {workspace.name}
            </button>
          </li>
        ))}
      </ul>

      <form className="workspace-create-form" onSubmit={handleCreate}>
        <Input
          placeholder="New workspace name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Button type="submit" disabled={createWorkspace.isPending}>
          Create workspace
        </Button>
      </form>
    </div>
  );
};
