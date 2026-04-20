import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { validateDTO } from "../middlewares/validation.middleware";
import { loanSchema } from "../dtos/loan.dto";
import { acceptLoan, confirmReturn, createLoan, getLoan, getLoans, rejectLoan } from "../controllers/loan.controller";
import { adminMiddleware } from "../middlewares/admin.middleware";

const route = Router();

route.use(authMiddleware);

route.post("/", validateDTO(loanSchema), createLoan);
route.get("/", getLoans);

route.use(adminMiddleware);
route.patch("/accept/:loanId", acceptLoan);
route.patch("/reject/:loanId", rejectLoan);
route.get("/:loanId", getLoan);
route.patch("/return/:loanId", confirmReturn);
export default route;