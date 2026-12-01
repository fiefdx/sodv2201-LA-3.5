import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

// Frontend route protection only controls navigation.
// The Express middleware must still verify the token for every protected API request.
function ProtectedRoute({ children }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/signin" replace />;
}

export default ProtectedRoute;
