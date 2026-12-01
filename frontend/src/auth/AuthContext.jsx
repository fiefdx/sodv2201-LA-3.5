import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

// JWT authentication: the token is kept in localStorage so it survives a refresh.
// Convenient for learning, but vulnerable to XSS. Production apps should consider
// short-lived tokens in memory + refresh tokens, or HttpOnly cookie designs.
export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user") || "null"));

  function login(data) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }

  return <AuthContext.Provider value={{ token, user, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
