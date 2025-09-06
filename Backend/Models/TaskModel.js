const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
     title: String,
  description: String,
  status: { type: String, default: "pending" },
  action: String,
  target: String,
  time: String,
  notifyAfterMinutes: Number,
  repeat: { type: String, enum: ["none", "daily", "weekly", "monthly"], default: "none" },
  nextRunTime: { type: Date, default: null }, // if repeat is set, store next run as Date
  lastUpdated: { type: Date, default: Date.now }
})


module.exports = mongoose.model('Task', taskSchema);