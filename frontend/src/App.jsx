import { Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import Signup from "./pages/Signup";
import Signin from "./pages/Signin";
import Students from "./pages/Students";
import Courses from "./pages/Courses";
import Enrolments from "./pages/Enrolments";
import ProtectedRoute from "./auth/ProtectedRoute";
import Logout from "./components/Logout";
import { useAuth } from "./auth/AuthContext";

function App() {
  const { user } = useAuth();
  return (
    <div>
      <h1>Student Registration System</h1>
      <nav>
        <Link to="/">Home</Link> | {" "}
        <Link to="/signup">Signup</Link> | {" "}
        {user ? (
          <>
            <span>Signed in as: {user.email}</span> | {" "}
            <Link to="/students">Students</Link> | {" "}
            <Link to="/courses">Courses</Link> | {" "}
            <Link to="/enrollments">Enrolments</Link> | {" "}
            <Logout />
          </>
        ) : (
          <Link to="/signin">Signin</Link>
        )}
      </nav>
      <hr />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/signin" element={<Signin />} />
        <Route path="/students" element={<ProtectedRoute><Students /></ProtectedRoute>} />
        <Route path="/courses" element={<ProtectedRoute><Courses /></ProtectedRoute>} />
        <Route path="/enrollments" element={<ProtectedRoute><Enrolments /></ProtectedRoute>} />
        <Route path="*" element={<h2>Page Not Found</h2>} />
      </Routes>
    </div>
  );
}

export default App;
