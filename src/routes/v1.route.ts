import { Router } from "express";
import userRoute from "./user.route";
import authRoute from "./auth.route";
import inventoryRoute from "./inventory.route";
import loanRoute from "./loan.route";
import notifRoute from "./notif.route";

const route = Router();

route.use("/users", userRoute);
route.use("/auth", authRoute);
route.use("/inventory", inventoryRoute);
route.use("/loan", loanRoute);
route.use("/notification", notifRoute);

export default route;