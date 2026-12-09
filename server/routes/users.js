import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { createUser, findUser } from "../models/userModel.js";

const router = express.Router();
import { SECRET } from "../config.js";

// Shared validation for register
const validateCredentials = (username, password) => {
  if (typeof username !== "string" || username.trim().length < 3) {
    return "Username must be at least 3 characters";
  }
  if (typeof password !== "string" || password.length < 8) {
    return "Password must be at least 8 characters";
  }
  return null;
};

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;

    const error = validateCredentials(username, password);
    if (error) return res.status(400).json({ error });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await createUser({
      username: username.trim(),
      password: hashedPassword,
    });

    res.status(201).json({ _id: user._id, username: user.username });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required" });
    }

    const user = await findUser({ username: username.trim() });
    if (!user) {
      return res.status(401).json({ error: "Invalid login" });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: "Invalid login" });
    }

    const token = jwt.sign({ userId: user._id }, SECRET, { expiresIn: "1h" });

    res.json({ token, username: user.username });
  } catch (err) {
    res.status(500).json({ error: "Something went wrong, please try again" });
  }
});

export default router;