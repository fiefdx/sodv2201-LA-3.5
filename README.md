# LA-3.5 – JWT Authentication and Deployment to Render (Lesson 3.5)

Full-stack Student Registration System converted from sessions (Lesson 3.4) to **JWT authentication**, with everything needed for **Render deployment**.

## Project structure
```
LA-3.5/
├── backend/
│   ├── config/db.js               # env-based MySQL pool (works locally & on Render)
│   ├── middleware/verifyToken.js  # verifies "Authorization: Bearer <token>"
│   ├── .env.example               # PORT, DB_*, JWT_SECRET, JWT_EXPIRES_IN, CLIENT_URL
│   ├── .gitignore
│   ├── package.json               # jsonwebtoken, bcryptjs, ... (session packages removed)
│   └── server.js                  # JWT signin, protected routes, CORS w/ CLIENT_URL,
│                                  # listens on process.env.PORT + 0.0.0.0
└── frontend/
    ├── .env.development           # VITE_API_URL=http://localhost:5050/api
    ├── package.json
    └── src/
        ├── auth/AuthContext.jsx   # token+user in localStorage (login/logout)
        ├── auth/ProtectedRoute.jsx# token ? children : <Navigate to="/signin" />
        ├── components/Logout.jsx  # client-side logout (removes token)
        ├── services/api.js        # import.meta.env.VITE_API_URL
        ├── pages/ ...             # protected fetches send Authorization: Bearer <token>
        ├── App.jsx                # Router + conditional nav
        └── main.jsx               # BrowserRouter > AuthProvider > App
```

## Part 1 – JWT checklist (completed)
- ✅ Separate copy of the Lesson 3.4 project (session middleware/store/cookies removed).
- ✅ `npm install jsonwebtoken dotenv`; `JWT_SECRET` + `JWT_EXPIRES_IN` in `.env` (never committed).
- ✅ `POST /api/signin` verifies credentials then returns `jwt.sign({ userId, email, role }, secret, { expiresIn })`.
- ✅ `middleware/verifyToken.js`: 401 when header missing/not Bearer, 401 when invalid/expired, sets `req.user`.
- ✅ All student/course/enrollment routes protected with `verifyToken` (plus admin-vs-student authorization from the 3.4 challenge).
- ✅ React `AuthContext` stores token+user in `localStorage`; `ProtectedRoute` checks the token.
- ✅ All protected fetches send `Authorization: Bearer <token>`; logout removes the token client-side.

### Local test results
| Test | Result |
|---|---|
| Sign in with valid credentials | Response contains `token`; token visible in DevTools → Application → localStorage |
| Open Students page | Network tab shows request with `Authorization: Bearer eyJ...` header; list loads |
| Remove token from localStorage, reload | Redirect to `/signin`; direct API call returns 401 `Access token is required` |
| Tampered/expired token | 401 `Invalid or expired token` |
| Logout | Token removed from localStorage, redirected to `/signin` |

## Part 2 – Deployment to Render (checklist + instructions)

Prerequisites: GitHub repo containing `backend/` and `frontend/` (with `.env` and `node_modules` excluded), and a **hosted MySQL** database reachable from the internet (Render has no managed MySQL; use PlanetScale/Outscale/AWS/Railway or your own server with remote access enabled). Copy your local data with:
`mysqldump -u root -p student_registration > dump.sql` → import into the hosted DB.

1. **Push to GitHub**
   `git add . && git commit -m "Prepare JWT authentication for deployment" && git push origin main`
2. **Backend Web Service** — New → Web Service → select repo → Root Directory `backend` → Node → Build `npm install` → Start `node server.js`.
3. **Backend environment variables** (Environment tab):
   `NODE_ENV=production`, `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT`, `JWT_SECRET` (new production secret), `JWT_EXPIRES_IN=1h`, `CLIENT_URL=https://<your-frontend>.onrender.com`
4. **Test deployed backend**: open `https://<api>.onrender.com/` → JSON message; POST `/api/signin` → returns a token. (Never publish real tokens/secrets in screenshots.)
5. **Frontend Static Site** — New → Static Site → Root Directory `frontend` → Build `npm install && npm run build` → Publish Directory `dist`.
6. **Frontend environment variable**: `VITE_API_URL=https://<api>.onrender.com/api` then **trigger a new deploy** (Vite embeds VITE_ vars at build time).
7. **Rewrite rule** (required for BrowserRouter): Source `/*` → Destination `/index.html` → Action `Rewrite`.
8. **Final test**: sign in on the public URL, load Students/Courses/Enrolments, search a student, logout; verify the Network tab shows the Authorization header; a protected request without a token returns 401.

### Troubleshooting quick reference
| Symptom | Fix |
|---|---|
| 401 on every protected call | Header must be `Authorization: Bearer <token>`; same `JWT_SECRET` that signed it; token not expired |
| Signin works locally, fails on Render | Hosted DB credentials, remote-connection allow-list, Render logs |
| CORS error | `CLIENT_URL` must match frontend origin exactly (https, no trailing slash) |
| Frontend still calls localhost | Set `VITE_API_URL` in Render and redeploy (build-time variable) |
| Refresh on `/students` → 404 | Add the `/* → /index.html` rewrite rule |
| DB connection timeout | Database must be hosted & reachable — not localhost on your laptop |
| JWT secret missing | Set `JWT_SECRET` in Render environment; never commit it |

See `answers-check-understanding.md` for the question answers.
