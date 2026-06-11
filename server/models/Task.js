const mongoose = require('mongoose');

// Define the Task Schema
// This tells MongoDB how task details are structured
const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Task title is required'],
    trim: true
  },
  description: {
    type: String,
    trim: true,
    default: '' // Default to empty string if no description is provided
  },
  status: {
    type: String,
    enum: {
      values: ['Pending', 'In Progress', 'Completed'],
      message: '{VALUE} is not a valid task status'
    },
    default: 'Pending' // New tasks are 'Pending' by default
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Links this task to a specific User
    required: true
  }
}, {
  // Automatically creates 'createdAt' (Creation Date) and 'updatedAt' fields
  timestamps: true
});

// Create and export the Task model
module.exports = mongoose.model('Task', taskSchema);
