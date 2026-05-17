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
  createItem,
  getItem,
  createUnit,
  updateItem,
  updateCategory,
  updateItemAvalible,
  updateUnit,
  patchLocation,
  getUnit,
} from "../controllers/inventory.controller";
import { validateDTO } from "../middlewares/validation.middleware";
import {
  categorySchema,
  itemSchema,
  locationSchema,
  putItemAvalibleSchema,
  unitStatusSchema,
  updateItemSchema,
} from "../dtos/inventory.dtos";
import { getSummary } from "../controllers/summary.controller";

const route = Router();

route.use(authMiddleware);

route.get("/item", getItems);
route.get("/item/:itemId", getItem);

route.get("/category", getCategorys);
route.get("/location", getLocations);

route.get("/unit/schedule/:unitId", getUnit);

route.use(adminMiddleware);

route.post("/category", validateDTO(categorySchema), createCategory);
route.patch(
  "/category/:categoryId",
  validateDTO(categorySchema),
  updateCategory,
);

route.post("/location", validateDTO(locationSchema), createLocation);
route.patch("/location/:locationId", patchLocation);

route.post(
  "/item",
  uploadImage.single("image"),
  validateDTO(itemSchema),
  createItem,
);
route.patch(
  "/item/:itemId",
  uploadImage.single("image"),
  validateDTO(updateItemSchema),
  updateItem,
);
route.patch(
  "/item/availability/:itemId",
  validateDTO(putItemAvalibleSchema),
  updateItemAvalible,
);

route.post("/unit/:itemId", createUnit);
route.patch("/unit/:unitId", validateDTO(unitStatusSchema), updateUnit);
route.get("/summary", getSummary);

export default route;
