import { Router } from "express";
import { login, resetPassword } from "../controllers/auth.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const route = Router();

route.post("/login", login);
route.post("/reset", authMiddleware, resetPassword);

export default route;