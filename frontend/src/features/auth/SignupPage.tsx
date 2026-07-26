import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSignup } from "../../api/hooks/useAuth";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";

export const SignupPage = () => {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const signup = useSignup();
  const { login: setSession } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const { user, token } = await signup.mutateAsync({ email, password, displayName });
    setSession(user, token);
    navigate("/workspaces");
  };

  return (
    <div className="auth-page">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1>Create your TeamGrid account</h1>
        <Input
          placeholder="Display name"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          required
        />
        <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Input
          type="password"
          placeholder="Password (min 8 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />
        {signup.isError && <p className="form-error">Could not create account. Email may already be in use.</p>}
        <Button type="submit" disabled={signup.isPending}>
          {signup.isPending ? "Creating account..." : "Sign up"}
        </Button>
        <p>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
};
