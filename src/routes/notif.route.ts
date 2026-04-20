import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { getNotifications, readNotif } from "../controllers/notif.controller";

const route = Router();

route.use(authMiddleware);

route.get("/", getNotifications);
route.patch("/:loanId", readNotif);

export default route;