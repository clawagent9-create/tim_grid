import { FormEvent, useState } from "react";
import { useInviteToWorkspace } from "../../api/hooks/useWorkspaces";
import { Modal } from "../../components/Modal";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import type { Role } from "../../api/types";

interface InviteModalProps {
  workspaceId: string;
  onClose: () => void;
}

export const InviteModal = ({ workspaceId, onClose }: InviteModalProps) => {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("MEMBER");
  const invite = useInviteToWorkspace(workspaceId);
  const [result, setResult] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const response = await invite.mutateAsync({ email, role });
    setResult(
      response.status === "joined"
        ? `${email} was added to the workspace.`
        : `${email} hasn't signed up yet — they'll join automatically once they do.`
    );
    setEmail("");
  };

  return (
    <Modal title="Invite a teammate" onClose={onClose}>
      <form onSubmit={handleSubmit} className="invite-form">
        <Input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <select value={role} onChange={(e) => setRole(e.target.value as Role)}>
          <option value="ADMIN">Admin</option>
          <option value="MEMBER">Member</option>
          <option value="GUEST">Guest</option>
        </select>
        <Button type="submit" disabled={invite.isPending}>
          Send invite
        </Button>
        {result && <p className="form-success">{result}</p>}
      </form>
    </Modal>
  );
};
