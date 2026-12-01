import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

// JWT logout: remove the token/user from the client.
// The token itself remains valid until it expires — that is a property of
// stateless JWT authentication (immediate revocation needs a server-side strategy).
function Logout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/signin", { replace: true });
  }

  return <button type="button" onClick={handleLogout}>Logout</button>;
}

export default Logout;
