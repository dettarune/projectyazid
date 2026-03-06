import { Router } from "express";
import { storeUser } from "../controller/user.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { adminMiddleware } from "../middlewares/admin.middleware";

const route = Router();

route.post("/users", authMiddleware, adminMiddleware, storeUser);

export default route