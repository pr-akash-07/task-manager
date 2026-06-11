# 📝 Task Manager Application

Welcome to the **Task Manager**! This is a simple, full-stack web application designed for learning purposes. It demonstrates the fundamentals of building a REST API, implementing user authentication, managing database operations, and creating a responsive frontend dashboard.

## 🚀 Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript, and Bootstrap 5 (for responsive layouts & forms).
- **Backend**: Node.js & Express.js (REST API framework).
- **Database**: MongoDB with Mongoose (ODM).
- **Authentication**: JSON Web Token (JWT) with password hashing using `bcryptjs`.

---

## 📂 Folder Structure

The project is structured logically to separate backend concerns from frontend assets:

```text
task-manager/
│
├── client/                      # Frontend folder (served statically by Express)
│   ├── index.html               # Welcome, login, and registration screen
│   ├── dashboard.html           # Main tasks dashboard showing stats, filters, & cards
│   ├── css/
│   │   └── style.css            # Custom CSS styling (includes Dark Mode styles)
│   └── js/
│       ├── auth.js              # Frontend logic for signup, login, & token handling
│       └── dashboard.js         # Frontend logic for task CRUD, filtering, & stats
│
├── server/                      # Backend folder
│   ├── models/
│   │   ├── User.js              # MongoDB schema for users (hashing ready)
│   │   └── Task.js              # MongoDB schema for tasks (linked to User)
│   ├── middleware/
│   │   └── auth.js              # JWT authentication route protector
│   ├── routes/
│   │   ├── auth.js              # API endpoints for signup and login
│   │   └── tasks.js             # API endpoints for task CRUD operations
│   └── server.js                # Core entry point (connects DB & serves client)
│
├── .env                         # Local environment variables (ignored by Git)
├── package.json                 # Dependency definitions and NPM scripts
└── README.md                    # Setup and usage guide (this file)
```

---

## 🛠️ Getting Started Locally

Follow these step-by-step instructions to get the application running on your computer.

### Prerequisites

1. **Node.js**: Make sure Node.js (v14 or higher) is installed on your computer. Download it from [nodejs.org](https://nodejs.org/).
2. **MongoDB**: You need MongoDB installed locally. Start the MongoDB service. Alternatively, you can use a [MongoDB Atlas](https://www.mongodb.com/atlas/database) cloud database connection.

### Installation

1. Open your terminal (Command Prompt, PowerShell, or Bash) and navigate to the project directory:
   ```bash
   cd task-manager
   ```

2. Install the required dependencies:
   ```bash
   npm install
   ```
   *(Note: On Windows, if PowerShell restricts running script command utilities, run `cmd /c npm install` instead).*

### Configuration

Create a file named `.env` in the root of the `task-manager` folder (we have pre-created this for you). It should contain:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/task_manager
JWT_SECRET=my_super_secret_key_12345
```

- **PORT**: The port where your local Express server will listen.
- **MONGODB_URI**: Connection string for your MongoDB database.
- **JWT_SECRET**: A secret key phrase used by JWT to sign and verify session tokens.

### Running the Application

- **Development Mode** (restarts the server automatically when you save changes):
  ```bash
  npm run dev
  ```
- **Normal Start**:
  ```bash
  npm start
  ```

Once the server has started, open your browser and navigate to:
👉 **[http://localhost:5000](http://localhost:5000)**

---

## 📡 API Endpoints

The backend exposes the following RESTful API routes:

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Register a new user. Expects JSON: `{ "username": "...", "email": "...", "password": "..." }`.
- `POST /api/auth/login` - Login to get a JWT token. Expects JSON: `{ "email": "...", "password": "..." }`.

### Tasks Management (`/api/tasks` - *JWT Protected*)
*All requests below must include the `Authorization` header set to `Bearer <your_token_here>`.*
- `GET /api/tasks` - Get all tasks for the logged-in user. Supports URL query params:
  - `?search=title` (case-insensitive title search)
  - `?status=Pending` (filters by status: `Pending`, `In Progress`, or `Completed`)
- `POST /api/tasks` - Create a new task. Expects JSON: `{ "title": "...", "description": "...", "status": "..." }`.
- `PUT /api/tasks/:id` - Edit/update details or status of a task by its ID.
- `DELETE /api/tasks/:id` - Delete a task by ID.

---

## 🌐 Deployment Guidelines

### 1. Deploying the Backend (API) to Render or Railway
To host the database and API online:
1. Push your code repository to GitHub.
2. Link your GitHub repository to [Render](https://render.com/) or [Railway](https://railway.app/).
3. Set up the environment variables in their dashboard settings:
   - Set `MONGODB_URI` to your MongoDB Atlas cloud database URI.
   - Set `JWT_SECRET` to a strong custom secret phrase.
   - The platform will automatically populate the `PORT` variable.
4. Set the build commands:
   - Build Command: `npm install`
   - Start Command: `npm start`

### 2. Deploying the Frontend (Client) to Vercel or Netlify
Since the Express server serves the frontend files statically, you can deploy the entire application as a single Node.js app on Render/Railway. 

However, if you want to deploy the frontend separately to [Vercel](https://vercel.com/):
1. Configure Vercel to look inside the `client/` folder.
2. In `client/js/auth.js` and `client/js/dashboard.js`, change the API endpoints fetch URLs from relative paths (e.g. `/api/tasks`) to absolute paths matching your deployed backend URL (e.g. `https://your-backend.onrender.com/api/tasks`).
3. Add a CORS configuration on your backend server to allow request processing from your Vercel frontend URL.

---

## 📖 Key Concepts Learned
- **RESTful Design**: Interacting with database objects via `GET`, `POST`, `PUT`, and `DELETE` HTTP methods.
- **JWT Sessions**: Securing client-server communication using state-less tokens instead of database sessions.
- **Password Hashing**: Securing credentials using salted hashes (`bcryptjs`) before saving to database.
- **Dynamic DOM Manipulation**: Building and deleting elements dynamically in Vanilla JavaScript using AJAX requests.
