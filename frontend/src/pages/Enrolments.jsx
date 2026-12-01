import { useEffect, useState } from "react";
import API_URL from "../services/api";

function Enrolments() {
  const [enrolments, setEnrolments] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [enrollmentDate, setEnrollmentDate] = useState("");
  const [message, setMessage] = useState("");

  function authHeaders() {
    const token = localStorage.getItem("token");
    return { Authorization: `Bearer ${token}` };
  }

  async function fetchEnrolments() {
    try {
      const response = await fetch(`${API_URL}/enrollments`, { headers: authHeaders() });
      if (!response.ok) throw new Error("Unable to retrieve enrolments");
      const data = await response.json();
      setEnrolments(data);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    fetchEnrolments();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/enrollments`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ student_id: studentId, course_id: courseId, enrollment_date: enrollmentDate })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to create enrolment");
      setMessage(data.message || "Student enrolled successfully");
      setStudentId("");
      setCourseId("");
      setEnrollmentDate("");
      await fetchEnrolments();
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <div>
      <h2>Enrolments</h2>
      <form onSubmit={handleSubmit}>
        <label>Student ID:</label>
        <input type="number" value={studentId} onChange={(e) => setStudentId(e.target.value)} />
        <label>Course ID:</label>
        <input type="number" value={courseId} onChange={(e) => setCourseId(e.target.value)} />
        <label>Enrolment Date:</label>
        <input type="date" value={enrollmentDate} onChange={(e) => setEnrollmentDate(e.target.value)} />
        <button type="submit">Enrol Student</button>
      </form>

      <p>{message}</p>

      <h3>Enrolment Records</h3>
      <ul>
        {enrolments.map(item => (
          <li key={item.enrollment_id}>
            Student ID: {item.student_id} - Course ID: {item.course_id} - {String(item.enrollment_date).slice(0, 10)}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Enrolments;
