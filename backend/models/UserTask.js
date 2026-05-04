/**
 * UserTask Model
 * Tracks user task completions and rewards
 */

const mongoose = require('mongoose');

const userTaskSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  task: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },
  rewardEarned: {
    type: Number,
    default: 0
  },
  completedAt: {
    type: Date,
    default: null
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

// Compound indexes
userTaskSchema.index({ user: 1, task: 1 });
userTaskSchema.index({ user: 1, status: 1 });
userTaskSchema.index({ task: 1, status: 1 });

module.exports = mongoose.model('UserTask', userTaskSchema);