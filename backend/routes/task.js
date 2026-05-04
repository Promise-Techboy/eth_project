/**
 * Task Routes
 * Handles task management and user task completions
 */

const express = require('express');
const Task = require('../models/Task');
const UserTask = require('../models/UserTask');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { auth } = require('../middleware/auth');

const router = express.Router();

// GET /api/tasks - Get all available tasks
router.get('/', auth, async (req, res, next) => {
  try {
    const tasks = await Task.find({ isActive: true }).sort({ createdAt: -1 });

    // Get user's completed tasks
    const userTasks = await UserTask.find({
      user: req.user.id,
      status: 'completed'
    }).select('task');

    const completedTaskIds = userTasks.map(ut => ut.task.toString());

    // Add completion status to tasks
    const tasksWithStatus = tasks.map(task => ({
      id: task._id,
      title: task.title,
      description: task.description,
      type: task.type,
      reward: task.reward,
      maxCompletions: task.maxCompletions,
      isCompleted: completedTaskIds.includes(task._id.toString()),
      createdAt: task.createdAt
    }));

    res.json({ tasks: tasksWithStatus });
  } catch (error) {
    next(error);
  }
});

// POST /api/tasks/:taskId/complete - Complete a task
router.post('/:taskId/complete', auth, async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task || !task.isActive) {
      return res.status(404).json({ error: 'Task not found or inactive' });
    }

    // Check if user has already completed this task (if maxCompletions = 1)
    if (task.maxCompletions === 1) {
      const existingCompletion = await UserTask.findOne({
        user: req.user.id,
        task: task._id,
        status: 'completed'
      });

      if (existingCompletion) {
        return res.status(400).json({ error: 'Task already completed' });
      }
    }

    // Create user task completion
    const userTask = new UserTask({
      user: req.user.id,
      task: task._id,
      status: 'completed',
      rewardEarned: task.reward,
      completedAt: new Date(),
      metadata: req.body.metadata || {}
    });

    await userTask.save();

    // Update user balance
    const user = await User.findById(req.user.id);
    user.balance += task.reward;
    user.totalMined += task.reward; // Tasks count as mined ETH
    await user.save();

    // Create transaction record
    await Transaction.create({
      user: req.user.id,
      type: 'task_reward',
      amount: task.reward,
      netAmount: task.reward,
      status: 'completed',
      description: `Task reward: ${task.title}`,
      completedAt: new Date()
    });

    res.json({
      message: 'Task completed successfully',
      reward: task.reward,
      newBalance: user.balance
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/tasks/user/stats - Get user's task statistics
router.get('/user/stats', auth, async (req, res, next) => {
  try {
    const stats = await UserTask.aggregate([
      { $match: { user: req.user.id, status: 'completed' } },
      {
        $group: {
          _id: null,
          totalTasksCompleted: { $sum: 1 },
          totalRewardsEarned: { $sum: '$rewardEarned' }
        }
      }
    ]);

    const userStats = stats[0] || { totalTasksCompleted: 0, totalRewardsEarned: 0 };

    res.json(userStats);
  } catch (error) {
    next(error);
  }
});

// Admin routes for task management
const requireAdmin = async (req, res, next) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

// GET /api/tasks/admin - Get all tasks (admin)
router.get('/admin', auth, requireAdmin, async (req, res, next) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json({ tasks });
  } catch (error) {
    next(error);
  }
});

// POST /api/tasks/admin - Create new task (admin)
router.post('/admin', auth, requireAdmin, async (req, res, next) => {
  try {
    const { title, description, type, reward, maxCompletions, requirements } = req.body;

    const task = new Task({
      title,
      description,
      type,
      reward: parseFloat(reward),
      maxCompletions: parseInt(maxCompletions) || 1,
      requirements: requirements || {}
    });

    await task.save();
    res.status(201).json({ message: 'Task created successfully', task });
  } catch (error) {
    next(error);
  }
});

// PUT /api/tasks/admin/:id - Update task (admin)
router.put('/admin/:id', auth, requireAdmin, async (req, res, next) => {
  try {
    const { title, description, type, reward, maxCompletions, isActive, requirements } = req.body;

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    task.title = title || task.title;
    task.description = description || task.description;
    task.type = type || task.type;
    task.reward = reward !== undefined ? parseFloat(reward) : task.reward;
    task.maxCompletions = maxCompletions !== undefined ? parseInt(maxCompletions) : task.maxCompletions;
    task.isActive = isActive !== undefined ? isActive : task.isActive;
    task.requirements = requirements || task.requirements;

    await task.save();
    res.json({ message: 'Task updated successfully', task });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/tasks/admin/:id - Delete task (admin)
router.delete('/admin/:id', auth, requireAdmin, async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;