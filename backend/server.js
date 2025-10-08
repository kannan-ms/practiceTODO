const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const { exec } = require('child_process');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/todoapp';

mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
    .then(() => console.log('Connected to MongoDB'))
    .catch((error) => console.error('MongoDB connection error:', error));

// Todo Schema
const TodoSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    completed: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Create a text index for efficient search on title and description
TodoSchema.index({ title: 'text', description: 'text' });

const Todo = mongoose.model('Todo', TodoSchema);

// Routes

// Get all todos
app.get('/api/todos', async (req, res) => {
    try {
        const { search } = req.query;

        let query = {};

        if (search) {
            // Prefer text search when index is available
            // Use case-insensitive regex fallback for simple deployments
            try {
                query = { $text: { $search: search } };
                // Use projection to include text score if desired in future
            } catch (err) {
                // If text search fails (shouldn't normally), fallback to regex
                query = {
                    $or: [
                        { title: { $regex: search, $options: 'i' } },
                        { description: { $regex: search, $options: 'i' } }
                    ]
                };
            }
        }

        const todos = await Todo.find(query).sort({ createdAt: -1 });
        res.json(todos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get single todo
app.get('/api/todos/:id', async (req, res) => {
    try {
        const todo = await Todo.findById(req.params.id);
        if (!todo) {
            return res.status(404).json({ error: 'Todo not found' });
        }
        res.json(todo);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create new todo
app.post('/api/todos', async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title) {
            return res.status(400).json({ error: 'Title is required' });
        }

        const todo = new Todo({
            title,
            description
        });

        const savedTodo = await todo.save();
        res.status(201).json(savedTodo);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Update todo
app.put('/api/todos/:id', async (req, res) => {
    try {
        const { title, description, completed } = req.body;

        const todo = await Todo.findByIdAndUpdate(
            req.params.id,
            {
                ...(title && { title }),
                ...(description !== undefined && { description }),
                ...(completed !== undefined && { completed }),
                updatedAt: Date.now()
            },
            { new: true, runValidators: true }
        );

        if (!todo) {
            return res.status(404).json({ error: 'Todo not found' });
        }

        res.json(todo);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Delete todo
app.delete('/api/todos/:id', async (req, res) => {
    try {
        const todo = await Todo.findByIdAndDelete(req.params.id);

        if (!todo) {
            return res.status(404).json({ error: 'Todo not found' });
        }

        res.json({ message: 'Todo deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Toggle todo completion
app.patch('/api/todos/:id/toggle', async (req, res) => {
    try {
        const todo = await Todo.findById(req.params.id);

        if (!todo) {
            return res.status(404).json({ error: 'Todo not found' });
        }

        todo.completed = !todo.completed;
        todo.updatedAt = Date.now();

        const updatedTodo = await todo.save();
        res.json(updatedTodo);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Todo API is running' });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);

    // Serve static files from frontend directory
    const frontendPath = path.join(__dirname, '..', 'frontend');
    app.use(express.static(frontendPath));

    // Automatically open the frontend in Chrome
    const frontendUrl = `http://localhost:${PORT}`;
    console.log(`Frontend will be available at: ${frontendUrl}`);

    // Open Chrome with the frontend URL
    const chromeCommand = process.platform === 'win32'
        ? `start chrome "${frontendUrl}"`
        : process.platform === 'darwin'
            ? `open -a "Google Chrome" "${frontendUrl}"`
            : `google-chrome "${frontendUrl}"`;

    setTimeout(() => {
        exec(chromeCommand, (error) => {
            if (error) {
                console.log('Could not automatically open Chrome. Please manually navigate to:', frontendUrl);
            } else {
                console.log('Frontend opened in Chrome!');
            }
        });
    }, 1000); // Wait 1 second for server to fully start
});