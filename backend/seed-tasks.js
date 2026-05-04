/**
 * Seed Tasks Script
 * Adds sample tasks to the database for testing
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Task = require('./models/Task');

const sampleTasks = [
  {
    title: "Complete Daily Login",
    description: "Log in to your account today to earn ETH rewards. This task resets daily.",
    type: "daily_login",
    reward: 0.001,
    maxCompletions: 1,
    requirements: {
      resetTime: "daily"
    }
  },
  {
    title: "Watch Advertisement",
    description: "Watch a short advertisement video to support our platform and earn ETH.",
    type: "watch_ad",
    reward: 0.005,
    maxCompletions: 3,
    requirements: {
      duration: 30 // seconds
    }
  },
  {
    title: "Share on Social Media",
    description: "Share our platform on your social media accounts to help us grow.",
    type: "social_share",
    reward: 0.01,
    maxCompletions: 1,
    requirements: {
      platforms: ["twitter", "facebook", "linkedin"]
    }
  },
  {
    title: "Take Quick Survey",
    description: "Help us improve by completing a short 5-question survey about your experience.",
    type: "survey",
    reward: 0.002,
    maxCompletions: 1,
    requirements: {
      questions: 5
    }
  },
  {
    title: "Download Mobile App",
    description: "Download our mobile app from the app store and create an account.",
    type: "download",
    reward: 0.05,
    maxCompletions: 1,
    requirements: {
      platforms: ["ios", "android"]
    }
  },
  {
    title: "Refer a Friend",
    description: "Invite a friend to join our platform using your referral link.",
    type: "referral",
    reward: 0.02,
    maxCompletions: 5,
    requirements: {
      successfulReferrals: 1
    }
  }
];

async function seedTasks() {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ethminer';
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    // Clear existing tasks
    await Task.deleteMany({});
    console.log('🧹 Cleared existing tasks');

    // Insert sample tasks
    const tasks = await Task.insertMany(sampleTasks);
    console.log(`✅ Seeded ${tasks.length} tasks successfully`);

    // Display created tasks
    console.log('\n📋 Created Tasks:');
    tasks.forEach(task => {
      console.log(`- ${task.title}: ${task.reward} ETH (${task.type})`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding tasks:', error);
    process.exit(1);
  }
}

// Run the seed function
seedTasks();