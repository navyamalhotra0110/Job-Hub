import { useAuth } from "../context/AuthContext";

export default function Toast() {
  const { toastState } = useAuth();
  if (!toastState.visible) return null;

  return (
    <div
      className="jobhub-toast"
      role="status"
      style={{ background: toastState.isError ? "#a42d20" : "#1b4332" }}
    >
      {toastState.message}
    </div>
  );
}