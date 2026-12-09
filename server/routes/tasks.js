import express from "express";

import {
  createTask,
  getTasksByUser,
  updateTask,
  deleteTask,
  updateStatus,
} from "../models/taskModel.js";

import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// CREATE TASK
router.post("/", authenticate, async (req, res) => {
  try {
    const task = await createTask({
      ...req.body,
      userId: req.user.userId,  
    });
    res.status(201).json(task);        
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET USER TASKS 
router.get("/", authenticate, async (req, res) => {
  try {
    const tasks = await getTasksByUser(req.user.userId);
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE TASK 
router.put("/:id", authenticate, async (req, res) => {
  try {
    const updated = await updateTask(req.params.id, req.user.userId, req.body); 
    if (!updated) return res.status(404).json({ error: "Task not found" });   
    res.json(updated);                                      
  } catch (err) {
    res.status(400).json({ error: err.message });        
  }
});

// DELETE TASK 
router.delete("/:id", authenticate, async (req, res) => {
  try {
    const removed = await deleteTask(req.params.id, req.user.userId); 
    if (!removed) return res.status(404).json({ error: "Task not found" });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CHANGE STATUS
router.patch("/:id/status", authenticate, async (req, res) => {
  try {
    const updated = await updateStatus(req.params.id, req.user.userId, req.body.status);
    if (!updated) return res.status(404).json({ error: "Task not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;