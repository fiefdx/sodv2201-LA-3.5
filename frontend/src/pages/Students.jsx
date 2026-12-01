import { useEffect, useState } from "react";
import API_URL from "../services/api";

function Students() {
  const [students, setStudents] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [student, setStudent] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);

  async function fetchStudents() {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/students`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load students");
      setStudents(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStudents();
  }, []);

  async function handleSearch(e) {
    e.preventDefault();
    setStudent(null);
    setMessage("");
    const id = Number(studentId);
    if (!Number.isInteger(id) || id < 1) {
      setMessage("Enter a valid positive student ID.");
      return;
    }

    setSearching(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/students/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Student search failed");
      setStudent(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSearching(false);
    }
  }

  return (
    <div>
      <h2>Students</h2>

      <form onSubmit={handleSearch}>
        <label>Search by Student ID:</label>
        <input type="number" min="1" step="1" value={studentId}
          onChange={(e) => setStudentId(e.target.value)} required />
        <button type="submit" disabled={searching}>{searching ? "Searching..." : "Search"}</button>
      </form>

      {message && <p>{message}</p>}

      {student && (
        <div>
          <h3>Search Result</h3>
          <p>ID: {student.student_id}</p>
          <p>Name: {student.first_name} {student.last_name}</p>
          <p>Phone: {student.phone}</p>
          <p>Address: {student.address}</p>
        </div>
      )}

      <h3>All Students</h3>
      {loading ? (
        <p>Loading students...</p>
      ) : students.length === 0 ? (
        <p>No student records found.</p>
      ) : (
        students.map((item) => (
          <p key={item.student_id}>{item.student_id} - {item.first_name} {item.last_name}</p>
        ))
      )}
    </div>
  );
}

export default Students;
