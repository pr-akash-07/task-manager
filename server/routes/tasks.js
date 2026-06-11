const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const auth = require('../middleware/auth'); // Import authentication middleware to protect all routes here

// Apply auth middleware to all routes in this file
// This ensures only logged-in users can access these endpoints
router.use(auth);

// GET /api/tasks
// Retrieves tasks for the logged-in user. Supports optional search and status filtering.
router.get('/', async (req, res) => {
  try {
    // Start with a query filter that limits results to the logged-in user's tasks
    const query = { userId: req.user.id };

    // Search filter: if title search term is provided in the query string (e.g. ?search=homework)
    if (req.query.search) {
      query.title = { $regex: req.query.search, $options: 'i' }; // Case-insensitive partial matches
    }

    // Status filter: if a status filter is provided (e.g. ?status=Completed)
    if (req.query.status && req.query.status !== 'All') {
      query.status = req.query.status;
    }

    // Fetch matching tasks from MongoDB, sorted by creation date (newest first)
    const tasks = await Task.find(query).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    console.error('Fetch Tasks Error:', error);
    res.status(500).json({ message: 'Server error. Failed to retrieve tasks.' });
  }
});

// POST /api/tasks
// Creates a new task for the logged-in user
router.post('/', async (req, res) => {
  try {
    const { title, description, status } = req.body;

    // Simple validation: a title is always required
    if (!title) {
      return res.status(400).json({ message: 'Task title is required.' });
    }

    // Create the task object, linking it to the logged-in user
    const newTask = new Task({
      title,
      description: description || '',
      status: status || 'Pending',
      userId: req.user.id // Taken from the verified JWT token payload (in auth middleware)
    });

    // Save the new task in the database
    await newTask.save();
    res.status(201).json(newTask);
  } catch (error) {
    console.error('Create Task Error:', error);
    res.status(500).json({ message: 'Server error. Failed to create task.' });
  }
});

// PUT /api/tasks/:id
// Updates a task's details (title, description, or status)
router.put('/:id', async (req, res) => {
  try {
    const { title, description, status } = req.body;

    // Find the task and make sure it belongs to the logged-in user
    const task = await Task.findOne({ _id: req.params.id, userId: req.user.id });
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found or unauthorized.' });
    }

    // Update fields if they are sent in the request body
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;

    // Save the updated task in MongoDB
    await task.save();
    res.json(task);
  } catch (error) {
    console.error('Update Task Error:', error);
    res.status(500).json({ message: 'Server error. Failed to update task.' });
  }
});

// DELETE /api/tasks/:id
// Deletes a specific task
router.delete('/:id', async (req, res) => {
  try {
    // Find the task by id and delete it only if it belongs to the logged-in user
    const deletedTask = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user.id });

    if (!deletedTask) {
      return res.status(404).json({ message: 'Task not found or unauthorized.' });
    }

    res.json({ message: 'Task deleted successfully.' });
  } catch (error) {
    console.error('Delete Task Error:', error);
    res.status(500).json({ message: 'Server error. Failed to delete task.' });
  }
});

module.exports = router;
