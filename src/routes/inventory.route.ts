import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { adminMiddleware } from "../middlewares/admin.middleware";
import { uploadImage } from "../middlewares/multer.middleware";
import {
  createCategory,
  createLocation,
  getCategorys,
  getLocations,
  getItems,
  deleteItem,
  deleteUnit,
  updateUnit,
  createItem,
  getItem,
  deleteLocation,
  deleteCategory,
  createUnit,
} from "../controllers/inventory.controller";
import { validateDTO } from "../middlewares/validation.middleware";
import { categorySchema, itemSchema, locationSchema } from "../dtos/inventory.dtos";

const route = Router();

// User and admin can acces this endpoint
route.use(authMiddleware);
route.get("/item", getItems);
route.get("/item/:itemId", getItem);

route.get("/category", getCategorys);
route.get("/location", getLocations);

// Only admin can acces this endpoint
route.use(adminMiddleware);
route.post("/category", validateDTO(categorySchema), createCategory);
route.post("/location", validateDTO(locationSchema), createLocation);
route.delete("/location/:locationId", deleteLocation);
route.delete("/category/:categoryId", deleteCategory);

route.post("/item", uploadImage.single("image"), validateDTO(itemSchema), createItem);
route.delete("/item/:itemId", deleteItem);
route.delete("/item/unit/:unitId", deleteUnit);
route.patch("/item/unit/:unitId", updateUnit);
route.post("/item/:itemId/unit", createUnit);

export default route;