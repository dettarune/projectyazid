import { Router } from "express";
import { login, resetPassword } from "../controllers/auth.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { validateDTO } from "../middlewares/validation.middleware";
import { resetPasswordSchema } from "../dtos/auth.dto";

const route = Router();

route.post("/login", login);
route.post("/reset", authMiddleware, validateDTO(resetPasswordSchema), resetPassword);

export default route;