import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { validateDTO } from "../middlewares/validation.middleware";
import { createReportSchema } from "../dtos/damage-report.dto";
import {
  getDamageReports,
  patchDamageReportStatus,
  reportCreate,
} from "../controllers/damage-report.controller";
import { adminMiddleware } from "../middlewares/admin.middleware";

const route = Router();

route.use(authMiddleware);

route.post("/", validateDTO(createReportSchema), reportCreate);
route.get("/", getDamageReports);

route.use(adminMiddleware);

route.patch("/:id", patchDamageReportStatus);

export default route;