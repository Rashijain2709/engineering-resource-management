# Engineering Resource Management System

This is a full-stack application to manage engineers and their allocation across projects. The system helps managers assign engineers based on skills and availability and provides dashboards for both managers and engineers.

---

## Features

### Authentication and Roles

- Login with JWT authentication
- Manager and Engineer roles with protected routes
- Role-based dashboards

### Manager Capabilities

- View all engineers and their current capacity
- Create projects and assign engineers
- Track team load, with a warning when someone is over capacity
- View assignments and project statuses

### Engineer Capabilities

- View personal profile and workload
- See assigned projects with duration and roles

### Additional Features

- Skill tags for engineers and projects
- Responsive UI with sidebar layout
- Read-only demo accounts, no password needed
- Form validation using React Hook Form
- Dashboard views for workload and availability

---

## Technology Stack

### Frontend

- React with TypeScript
- Tailwind CSS
- Zustand (state management)
- React Hook Form

### Backend

- Node.js with Express and TypeScript
- MongoDB with Mongoose
- JWT authentication
- REST API with modular routing

---

## Access rules

| | Manager | Engineer | Demo account |
|---|---|---|---|
| View projects | Yes | Yes | Yes |
| View assignments | All | Own only | Same as its role |
| View the team and capacity | Yes | Own capacity only | Same as its role |
| Create or change projects and assignments | Yes | No | No |
| Edit own name, department and skills | Yes | Yes | No |

The server checks these rules on every request. Role can't be changed through the API.

---

## Folder Structure

```
engineering-resource-management/
├── api/                # Runs the server on Vercel
├── client/             # React frontend
├── server/             # Node.js + Express backend
│   ├── src/
│   ├── tests/
│   └── .env.example
└── vercel.json
```

---

## Setup

You need Node.js 20 or newer and a MongoDB database.

### Server

```bash
cd server
npm install
cp .env.example .env   # then fill in MONGO_URI and JWT_SECRET
npm run seed           # adds sample data to an empty database
npm run dev
```

`npm run seed -- --reset` deletes all existing data first.

### Client

```bash
cd client
npm install
npm start
```

### Tests

```bash
cd server
npm test
```

The tests use a temporary in-memory database, never your real one.

---

## Deploy on Vercel

Import the repository, keep the root folder, and add two environment variables:

- `MONGO_URI`: the MongoDB connection string. It can contain `<password>` instead of the real password
- `MONGO_PASSWORD`: the database password, needed only when the link contains `<password>`
- `JWT_SECRET`: a long random value, for example from `openssl rand -hex 32`

---

## AI usage report

- To brainstorm component structure and naming conventions
- To help write boilerplate code faster (e.g., basic form setup, routing patterns)
- To troubleshoot bugs and syntax errors more efficiently

---
