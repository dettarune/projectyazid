import { Router } from "express";
import { storeUser } from "../controller/user.controller";

const route = Router();

route.post("/users", storeUser);

export default route