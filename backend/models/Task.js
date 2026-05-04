/**
 * Task Model
 * MongoDB schema for user tasks and rewards
 */

const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['survey', 'download', 'watch_ad', 'social_share', 'referral', 'daily_login'],
    required: true
  },
  reward: {
    type: Number,
    required: true,
    min: 0
  },
  maxCompletions: {
    type: Number,
    default: 1 // How many times a user can complete this task
  },
  isActive: {
    type: Boolean,
    default: true
  },
  requirements: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for active tasks
taskSchema.index({ isActive: 1, createdAt: -1 });

module.exports = mongoose.model('Task', taskSchema);