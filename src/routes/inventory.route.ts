import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { adminMiddleware } from "../middlewares/admin.middleware";
import { uploadImage } from "../middlewares/multer.middleware";
import {
  createCategory,
  createLocation,
  getCategorys,
  getLocations,
  addNewItemController,
} from "../controllers/inventory.controller";

const route = Router();

route.use(authMiddleware, adminMiddleware);
route.post("/category", createCategory);
route.post("/location", createLocation);
route.get("/category", getCategorys);
route.get("/location", getLocations);
route.post("/item", uploadImage.single("image"), addNewItemController);

export default route;