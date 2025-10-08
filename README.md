# Todo Application

A full-stack Todo application built with Node.js, MongoDB, and vanilla JavaScript. This project is designed for practicing Git and GitHub workflows.

## Project Structure

```
ToDo/
├── backend/                 # Node.js server
│   ├── server.js           # Main server file
│   ├── package.json        # Backend dependencies
│   ├── .env               # Environment variables
│   └── .gitignore         # Backend gitignore
├── frontend/               # Frontend client
│   ├── index.html         # Main HTML file
│   └── script.js          # JavaScript functionality
└── README.md              # Project documentation
```

## Features

### Backend (Node.js + MongoDB)

- ✅ RESTful API with Express.js
- ✅ MongoDB integration with Mongoose
- ✅ CRUD operations for todos
- ✅ Input validation and error handling
- ✅ CORS enabled for frontend communication
- ✅ Environment variable configuration

### Frontend (HTML + Tailwind CSS)

- ✅ Responsive design with Tailwind CSS
- ✅ Add, edit, delete todos
- ✅ Mark todos as complete/incomplete
- ✅ Filter todos (All, Active, Completed)
- ✅ Real-time todo counter
- ✅ Modal for editing todos
- ✅ Loading states and error handling
- ✅ Font Awesome icons

## API Endpoints

| Method | Endpoint                | Description            |
| ------ | ----------------------- | ---------------------- |
| GET    | `/api/todos`            | Get all todos          |
| GET    | `/api/todos/:id`        | Get single todo        |
| POST   | `/api/todos`            | Create new todo        |
| PUT    | `/api/todos/:id`        | Update todo            |
| DELETE | `/api/todos/:id`        | Delete todo            |
| PATCH  | `/api/todos/:id/toggle` | Toggle todo completion |
| GET    | `/api/health`           | Health check           |

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- Git

### Installation

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd ToDo
   ```

2. **Setup Backend**

   ```bash
   cd backend
   npm install
   ```

3. **Configure Environment**

   - Copy `.env` file and update MongoDB connection string if needed
   - For local MongoDB: `mongodb://localhost:27017/todoapp`
   - For MongoDB Atlas: `mongodb+srv://username:password@cluster.mongodb.net/todoapp`

4. **Start MongoDB** (if using local installation)

   ```bash
   mongod
   ```

5. **Start the Application**

   ```bash
   npm run dev
   # or
   npm start
   ```

   This will:

   - Start the backend server on `http://localhost:5000`
   - Serve the frontend from the same port
   - Automatically open Chrome with the application

   **Alternative**: If you prefer to open the frontend manually, you can still open `frontend/index.html` directly in your browser.

### Usage

1. **Add Todo**: Fill in the title and optional description, then click "Add Todo"
2. **Edit Todo**: Click the edit icon next to any todo
3. **Complete Todo**: Click the circle icon to mark as complete/incomplete
4. **Delete Todo**: Click the trash icon to delete
5. **Filter Todos**: Use the filter buttons to show All, Active, or Completed todos

## Git Practice Ideas

This project is perfect for practicing various Git and GitHub workflows:

### Basic Git Commands

- `git init` - Initialize repository
- `git add .` - Stage changes
- `git commit -m "message"` - Commit changes
- `git status` - Check status
- `git log` - View commit history

### Branching Practice

- Create feature branches: `git checkout -b feature/add-search`
- Create bugfix branches: `git checkout -b bugfix/fix-validation`
- Merge branches: `git merge feature-branch`

### GitHub Workflows

- Create pull requests
- Code reviews
- Issue tracking
- Project boards
- GitHub Actions (CI/CD)

### Suggested Feature Branches

1. **feature/search-functionality** - Add search/filter by text
2. **feature/todo-categories** - Add categories or tags
3. **feature/due-dates** - Add due date functionality
4. **feature/user-authentication** - Add user login/signup
5. **feature/dark-mode** - Add dark/light theme toggle
6. **bugfix/mobile-responsive** - Fix mobile layout issues

## Development Tips

### Backend Development

- Use `npm run dev` for development with nodemon
- Check API endpoints with Postman or curl
- Monitor MongoDB with MongoDB Compass

### Frontend Development

- Use browser dev tools for debugging
- Test API integration thoroughly
- Ensure responsive design works on mobile

### Git Best Practices

- Write meaningful commit messages
- Use conventional commits: `feat:`, `fix:`, `docs:`, etc.
- Keep commits small and focused
- Use branches for new features
- Write good pull request descriptions

## Technologies Used

### Backend

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - MongoDB ODM
- **CORS** - Cross-origin requests
- **dotenv** - Environment variables

### Frontend

- **HTML5** - Markup
- **Tailwind CSS** - Styling (CDN)
- **Vanilla JavaScript** - Frontend logic
- **Font Awesome** - Icons (CDN)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write/update tests if applicable
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Next Steps

- [ ] Add user authentication
- [ ] Implement todo categories
- [ ] Add due dates and reminders
- [ ] Create mobile app version
- [ ] Add data export functionality
- [ ] Implement real-time updates with WebSocket
