# HR Pulse – Full-Stack Enterprise HR Management Platform

HR Pulse is a premium SaaS enterprise HR management dashboard that manages employee directories, tracks ongoing projects, processes resource requests, and provides deep analytics on staffing.

## Tech Stack

- **Frontend**: React.js, Tailwind CSS, Recharts, Framer Motion, Axios, Lucide Icons, React Router
- **Backend**: Node.js, Express.js, Mongoose ODM, JSON Web Token (JWT) Authentication
- **Database**: MongoDB

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) installed
- [MongoDB](https://www.mongodb.com/) running locally (port `27017`) or a MongoDB Atlas URI.

---

### Step 1: Run the Backend Server
1. Navigate to the `backend/` folder.
2. Verify or update the environment configurations in the `backend/.env` file:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/hrpulse
   JWT_SECRET=hrpulse_secret_key_12345_super_secure
   ```
3. Install dependencies and start:
   ```bash
   npm install
   npm run dev
   ```
   *Note: Upon first launch, the server will automatically seed the MongoDB database with initial sample employees, resource requests, projects, and notifications so you can interact with the app immediately.*

---

### Step 2: Run the Frontend Application
1. Navigate to the `frontend/` folder.
2. Install dependencies and start the Vite dev server:
   ```bash
   npm install
   npm run dev
   ```
3. Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Demo Credentials

You can log in to test role-based access control (RBAC) using any of the following pre-seeded users:

1. **Super Admin**
   - **Email**: `admin@hrpulse.com`
   - **Password**: `password123`
   - *Permissions: Full system access (create, edit, delete employees/projects, check all metrics).*

2. **HR Manager**
   - **Email**: `hr@hrpulse.com`
   - **Password**: `password123`
   - *Permissions: Approve/reject resource requests, edit employee directory and project assignments.*

3. **Employee (General)**
   - **Email**: `employee@hrpulse.com`
   - **Password**: `password123`
   - *Permissions: View dashboard, directory listings, and submit resource requests (no write/delete permissions).*

---

## File Structure

```
c:\antigravity(node,react)
├── backend/
│   ├── config/          # MongoDB connection helper
│   ├── controllers/     # Route handlers (auth, employees, dashboard, projects, requests, alerts)
│   ├── middleware/      # JWT auth guard and role restrictions
│   ├── models/          # Mongoose database schemas
│   ├── routes/          # Express routing setup
│   ├── .env             # Environment variables
│   ├── server.js        # Main entrypoint & seeding script
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/  # Layout elements (Sidebar, Navbar, ProtectedRoute)
    │   ├── context/     # AuthContext state provider
    │   ├── pages/       # Login, Dashboard, Employees, Requests, Projects, Analytics, Settings
    │   ├── App.jsx      # Router configuration
    │   ├── index.css    # Tailwind CSS and visual styles
    │   └── main.jsx     # Application bootstrap
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```
