# Practical 4: Building a RESTful API with Node.js and Express

A RESTful backend server with complete CRUD endpoints using Express middleware and an interactive dashboard frontend.

---

## 🛠️ Project Structure

```text
TaskManagerAPI/
├── middleware/
│   ├── logger.js          # Logs method, URL, and timestamp for every request
│   └── errorHandler.js    # Global error handler middleware
├── routes/
│   └── taskRoutes.js      # REST API routes (GET, POST, PUT, DELETE)
├── public/
│   ├── index.html         # Interactive Frontend UI
│   ├── style.css          # Modern dark styling
│   └── script.js          # API client and UI actions
├── app.js                 # Main Express server configuration
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
cd TaskManagerAPI
npm install
```

### 2. Run the Server
```bash
node app.js
```

The application will run on `http://localhost:3000`.

---

## 📋 REST API Endpoints

| Method | Endpoint | Description | Status Code |
| :--- | :--- | :--- | :--- |
| **GET** | `/tasks` | Retrieve all tasks | `200 OK` |
| **POST** | `/tasks` | Create a new task | `201 Created` |
| **PUT** | `/tasks/:id` | Update an existing task | `200 OK` / `404 Not Found` |
| **DELETE** | `/tasks/:id` | Delete a task by ID | `200 OK` / `404 Not Found` |
| **ALL** | Any undefined route | Catch-all route handler | `404 Not Found` |

---

## 🌐 Interactive Dashboard

Visit `http://localhost:3000/` in your browser to test endpoints visually, create/update/delete tasks in real-time, and inspect the live network activity feed.
