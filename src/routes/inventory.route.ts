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
  updateItem,
} from "../controllers/inventory.controller";
import { validateDTO } from "../middlewares/validation.middleware";
import {
  categorySchema,
  itemSchema,
  locationSchema,
  updateItemSchema,
} from "../dtos/inventory.dtos";

const route = Router();

route.use(authMiddleware);

route.get("/item", getItems);
route.get("/item/:itemId", getItem);

route.get("/category", getCategorys);
route.get("/location", getLocations);

route.use(adminMiddleware);

route.post("/category", validateDTO(categorySchema), createCategory);
route.delete("/category/:categoryId", deleteCategory);

route.post("/location", validateDTO(locationSchema), createLocation);
route.delete("/location/:locationId", deleteLocation);

route.post(
  "/item",
  uploadImage.single("image"),
  validateDTO(itemSchema),
  createItem,
);
route.delete("/item/:itemId", deleteItem);
route.patch(
  "/item/:itemId",
  uploadImage.single("image"),
  validateDTO(updateItemSchema),
  updateItem,
);

route.post("/item/:itemId/unit", createUnit);
route.patch("/item/unit/:unitId", updateUnit);
route.delete("/item/unit/:unitId", deleteUnit);

export default route;
