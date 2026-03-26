const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, or file://)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:5500',
      'http://127.0.0.1:5500',
      'http://localhost:5501',
      'http://127.0.0.1:5501'
    ];
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(null, true); // Allow for development
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
};
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// In-memory storage for tasks
let tasks = [
  { id: 1, title: 'Welcome to To-Do List', completed: false, createdAt: new Date() }
];

let nextId = 2;

/**
 * GET /api/tasks
 * Retrieve all tasks
 */
app.get('/api/tasks', (req, res) => {
  res.json({
    success: true,
    data: tasks
  });
});

/**
 * POST /api/tasks
 * Create a new task
 * Body: { title: string }
 */
app.post('/api/tasks', (req, res) => {
  const { title } = req.body;

  if (!title || title.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'Task title is required'
    });
  }

  const newTask = {
    id: nextId++,
    title: title.trim(),
    completed: false,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  tasks.push(newTask);

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: newTask
  });
});

/**
 * PUT /api/tasks/:id
 * Update a task (edit title or toggle completion)
 * Body: { title?: string, completed?: boolean }
 */
app.put('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { title, completed } = req.body;

  const task = tasks.find(t => t.id === parseInt(id));

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found'
    });
  }

  if (title !== undefined) {
    if (title.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Task title cannot be empty'
      });
    }
    task.title = title.trim();
  }

  if (completed !== undefined) {
    task.completed = completed;
  }

  task.updatedAt = new Date();

  res.json({
    success: true,
    message: 'Task updated successfully',
    data: task
  });
});

/**
 * DELETE /api/tasks/:id
 * Delete a task
 */
app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const index = tasks.findIndex(t => t.id === parseInt(id));

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: 'Task not found'
    });
  }

  const deletedTask = tasks.splice(index, 1);

  res.json({
    success: true,
    message: 'Task deleted successfully',
    data: deletedTask[0]
  });
});

/**
 * Error handling middleware
 */
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`\n🚀 To-Do List Server running at http://localhost:${PORT}`);
  console.log(`📝 API endpoints:`);
  console.log(`   GET    /api/tasks       - Get all tasks`);
  console.log(`   POST   /api/tasks       - Create a new task`);
  console.log(`   PUT    /api/tasks/:id   - Update a task`);
  console.log(`   DELETE /api/tasks/:id   - Delete a task\n`);
});
