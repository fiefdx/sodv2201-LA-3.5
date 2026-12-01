import { useEffect, useState } from "react";
import API_URL from "../services/api";

function Courses() {
  const [courses, setCourses] = useState([]);
  const [courseCode, setCourseCode] = useState("");
  const [courseName, setCourseName] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");

  async function authHeaders() {
    const token = localStorage.getItem("token");
    return { Authorization: `Bearer ${token}` };
  }

  async function fetchCourses() {
    try {
      const response = await fetch(`${API_URL}/courses`, { headers: await authHeaders() });
      if (!response.ok) throw new Error("Unable to retrieve courses");
      const data = await response.json();
      setCourses(data);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    fetchCourses();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/courses`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(await authHeaders()) },
        body: JSON.stringify({ course_code: courseCode, course_name: courseName, description })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to create course");
      setMessage(data.message || "Course created successfully");
      setCourseCode("");
      setCourseName("");
      setDescription("");
      await fetchCourses();
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <div>
      <h2>Courses</h2>
      <form onSubmit={handleSubmit}>
        <label>Course Code:</label>
        <input value={courseCode} onChange={(e) => setCourseCode(e.target.value)} />
        <label>Course Name:</label>
        <input value={courseName} onChange={(e) => setCourseName(e.target.value)} />
        <label>Description:</label>
        <input value={description} onChange={(e) => setDescription(e.target.value)} />
        <button type="submit">Add Course</button>
      </form>

      <p>{message}</p>

      <h3>Course Records</h3>
      <ul>
        {courses.map(course => (
          <li key={course.course_id}>{course.course_code} - {course.course_name}</li>
        ))}
      </ul>
    </div>
  );
}

export default Courses;
