# Lesson 3.5 – Check Your Understanding: Answers

**1. What are the three parts of a JWT?**
Header (token type + signing algorithm), Payload (claims such as userId, email, role, issued-at, expiration), and Signature — separated by dots: `xxxxx.yyyyy.zzzzz`.

**2. Is the JWT payload encrypted? Explain.**
No — it is Base6Url-encoded only. Anyone can decode and read it; the signature only proves it hasn't been tampered with. That's why sensitive data must never go into a JWT.

**3. What is the purpose of the JWT signature?**
It proves the token was created by the server (using the secret/private key) and that its contents were not modified. `jwt.verify()` recomputes the signature and fails with 401 if it doesn't match or the token expired.

**4. What information should never be stored in a JWT payload?**
Passwords, password hashes, and any confidential personal/sensitive data — because the payload is readable by anyone who has the token. Only identification claims (userId, email, role) belong there.

**5. What does `jwt.sign()` do?**
It creates a token: encodes header + payload, then signs them with the secret (`process.env.JWT_SECRET`), optionally adding expiry (`{ expiresIn: "1h" }`). Called after credentials are verified at signin.

**6. What does `jwt.verify()` do?**
It validates the signature with the same secret and checks expiration. Returns the decoded payload (we store it in `req.user`) or throws an error → our middleware responds 401.

**7. What is the purpose of the Authorization header?**
It is the standard header for sending credentials with an HTTP request. Our React app sends the JWT in it (`Authorization: Bearer <token>`) and the `verifyToken` middleware reads `req.headers.authorization`.

**8. What does the Bearer keyword indicate?**
It identifies the authentication scheme: the request bearer possesses the token and is entitled to use it (no username needed). The middleware therefore expects `Bearer <token>` and strips the prefix with `split(" ")[1]`.

**9. Why must backend routes verify a token even when React routes are protected?**
React protection is only UI navigation and can be bypassed (Thunder Client/curl). Only the backend can refuse to return data or perform operations without a valid token.

**10. Difference between HTTP 401 and HTTP 403?**
401 Unauthorized = authentication missing/invalid (who are you?). 403 Forbidden = authenticated but not permitted for this resource (e.g., a student requesting another student's profile).

**11. What happens when a JWT expires?**
`jwt.verify()` throws; protected endpoints respond 401 (`Invalid or expired token`). The user must sign in again to obtain a new token. The frontend may still show a signed-in state until an API call fails.

**12. Why is storing a token in localStorage convenient?**
It persists across page refreshes and is trivial to read when building the Authorization header — no extra session/profile round-trip needed.

**13. What security risk is associated with localStorage?**
Any injected/malicious script (XSS) can read the token and send it to an attacker — the stolen token stays valid until expiry. HttpOnly cookies or in-memory tokens + refresh tokens avoid this.

**14. Why should JWT_SECRET be stored in an environment variable?**
Anyone with the secret can forge valid tokens for any user. An env var keeps it out of source code/GitHub, allows different values per environment, and matches deployment practice (Render environment settings).

**15. Difference between a Render Web Service and a Static Site?**
Web Service runs a live Node process (our Express API, needs env vars, port from `process.env.PORT`). Static Site builds (`npm run build`) and serves files from `dist` — no server code; perfect for the Vite React frontend.

**16. Why can a deployed backend not connect to MySQL running only on your laptop?**
`localhost` on Render refers to Render's own container. Your laptop is behind NAT/private network and not listening publicly. The database must be hosted with a public host, credentials, and an allow-list including Render.

**17. Why must the frontend API URL be changed for production?**
A built frontend can't reach `http://localhost:5050` on the visitor's machine. The API URL must be the deployed backend's public HTTPS URL — injected via `VITE_API_URL` at build time (`import.meta.env`).

**18. Why does a React application using BrowserRouter need a rewrite rule on a static host?**
Routes like `/students` exist only inside React; the static host has no such file and would return 404 on direct entry/refresh. The rewrite (`/* → /index.html`) makes the host serve the SPA so React Router can handle the path.
