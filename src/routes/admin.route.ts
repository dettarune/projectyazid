import { Router } from "express";
import { deleteUser, getUsers, storeUser } from "../controller/user.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { adminMiddleware } from "../middlewares/admin.middleware";

const route = Router();

route.post("/users", authMiddleware, adminMiddleware, storeUser);
route.delete("/users/:userId", authMiddleware, adminMiddleware, deleteUser);
route.get("/users", authMiddleware, adminMiddleware, getUsers);

export default route