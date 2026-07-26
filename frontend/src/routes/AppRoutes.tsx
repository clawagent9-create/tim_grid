import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LoginPage } from "../features/auth/LoginPage";
import { SignupPage } from "../features/auth/SignupPage";
import { WorkspacePickerPage } from "../features/workspace/WorkspacePickerPage";
import { WorkspacePage } from "../features/workspace/WorkspacePage";
import { BoardPage } from "../features/board/BoardPage";

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const { user, isLoading } = useAuth();
  if (isLoading) return <p className="page-loading">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

export const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/signup" element={<SignupPage />} />
    <Route
      path="/workspaces"
      element={
        <ProtectedRoute>
          <WorkspacePickerPage />
        </ProtectedRoute>
      }
    />
    <Route
      path="/workspaces/:workspaceId"
      element={
        <ProtectedRoute>
          <WorkspacePage />
        </ProtectedRoute>
      }
    />
    <Route
      path="/boards/:boardId"
      element={
        <ProtectedRoute>
          <BoardPage />
        </ProtectedRoute>
      }
    />
    <Route path="*" element={<Navigate to="/workspaces" replace />} />
  </Routes>
);
