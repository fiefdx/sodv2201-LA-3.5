// Reads the API URL from a Vite environment variable so the same code works
// locally (http://localhost:5050/api) and in production (Render backend URL).
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5050/api";
export default API_URL;
