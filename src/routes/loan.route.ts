import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { validateDTO } from "../middlewares/validation.middleware";
import { loanSchema } from "../dtos/loan.dto";
import { createLoan, getLoans } from "../controllers/loan.controller";

const route = Router();

route.use(authMiddleware);

route.post("/", validateDTO(loanSchema), createLoan);
route.get("/", getLoans);

export default route;