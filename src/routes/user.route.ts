import { Router } from "express";
import { createUser, deleteUser, getProfileUser, getUsers } from "../controllers/user.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { adminMiddleware } from "../middlewares/admin.middleware";

const route = Router();

// Only admin
route.post("/", createUser);
route.delete("/:userId", authMiddleware, adminMiddleware, deleteUser);
route.get("/", authMiddleware, adminMiddleware, getUsers);

// Admin and user
route.get("/profile", authMiddleware, getProfileUser);

export default route