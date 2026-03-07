import { Router } from "express";
import userRoute from "./user.route";
import authRoute from "./auth.route";

const route = Router();

route.use("/users", userRoute);
route.use("/auth", authRoute);

export default route;