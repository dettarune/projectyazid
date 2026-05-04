import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { validateDTO } from "../middlewares/validation.middleware";
import { fcmTokenSchema } from "../dtos/notif.dtos";
import { createFCMToken } from "../controllers/notif.controller";

const route = Router();

route.use(authMiddleware);

route.post("/", validateDTO(fcmTokenSchema), createFCMToken);

export default route;