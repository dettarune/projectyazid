import { Router } from "express";
import userRoute from "./user.route";
import authRoute from "./auth.route";
import inventoryRoute from "./inventory.route";

const route = Router();

route.use("/users", userRoute);
route.use("/auth", authRoute);
route.use("/inventory", inventoryRoute);
export default route;