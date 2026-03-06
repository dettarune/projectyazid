import { Router } from "express";
import adminRoute from "./admin.route";
import authRoute from "./auth.route";

const route = Router();

route.use("/admin", adminRoute);
route.use("/auth", authRoute);

export default route;