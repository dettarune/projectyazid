import { Request, Response } from "express";
import { asyncHandler } from "../exceptions/async-handler.exception";
import { createError } from "../exceptions/error.exception";
import {
  CreateItemReq,
  PatchLocationReq,
  PutCategoryReq,
  PutItemAvabilityReq,
  UpdateItemReq,
  UpdateUnitReq,
} from "../dtos/inventory.dtos";
import {
  addNewItem,
  getItemById,
  getAllItem,
  updateItemById,
  putItemAvabilityById,
} from "../services/inventory/item.service";
import {
  addNewUnit,
  getUnitSchedule,
  updateUnitById,
} from "../services/inventory/unit.service";
import { getUserFromJWT } from "../utils/auth.util";
import { UserRole } from "@prisma/client";
import {
  addNewCategory,
  getAllCategory,
  updateCategoryById,
} from "../services/inventory/category.service";
import {
  addNewLocation,
  getAllLocation,
  patchLocationById,
} from "../services/inventory/location.service";

export const createCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const { categoryName } = req.body;

    const result = await addNewCategory(categoryName);

    return res.status(201).json({
      status: "success",
      statusCode: 200,
      message: "Berhasil menambah category",
      data: result,
    });
  },
);

export const createLocation = asyncHandler(
  async (req: Request, res: Response) => {
    const { locationName } = req.body;

    const result = await addNewLocation(locationName);

    return res.status(201).json({
      status: "success",
      statusCode: 200,
      message: "Berhasil menambah location",
      data: result,
    });
  },
);

export const getCategorys = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await getAllCategory();

    return res.status(200).json({
      status: "success",
      statusCode: 200,
      message: "Berhasil mengambil data category",
      data: result,
    });
  },
);

export const getLocations = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await getAllLocation();

    return res.status(200).json({
      status: "success",
      statusCode: 200,
      message: "Berhasil mengambil data lokasi",
      data: result,
    });
  },
);

export const updateCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const payload: PutCategoryReq = {
      id: encodeURIComponent(req.params?.categoryId as string),
      categoryName: req.body.categoryName,
    };

    const result = await updateCategoryById(payload);
    return res.status(200).json({
      status: "success",
      statusCode: 200,
      message: "Category berhasil diupdate",
      data: result,
    });
  },
);

export const patchLocation = asyncHandler(
  async (req: Request, res: Response) => {
    const payload: PatchLocationReq = {
      id: encodeURIComponent(req.params?.locationId as string),
      locationName: req.body?.locationName,
      isActive: req.body?.isActive,
    };

    const result = await patchLocationById(payload);
    return res.status(200).json({
      status: "success",
      statusCode: 200,
      message: "Location berhasil di perbarui",
      data: result,
    });
  },
);

export const createItem = asyncHandler(async (req: Request, res: Response) => {
  const file = req.file;
  if (!file || !file.buffer)
    throw createError("failed", 400, "File image wajib diupload");

  const payload: CreateItemReq = {
    ...req.body,
    image: file.buffer,
  };

  const result = await addNewItem(payload);

  return res.status(201).json({
    status: "success",
    statusCode: 201,
    message: `Berhasil menambah ${result.name}`,
    data: result,
  });
});

export const getItems = asyncHandler(async (req: Request, res: Response) => {
  const { role } = getUserFromJWT(req);
  const result = await getAllItem(role as UserRole);

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Berhasil mengambil data barang",
    data: result,
  });
});

export const getItem = asyncHandler(async (req: Request, res: Response) => {
  const id: string = encodeURIComponent(req.params?.itemId as string);
  const result = await getItemById(id);

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: `Berhasil mengambil data ${result.name}`,
    data: result,
  });
});

export const updateItem = asyncHandler(async (req: Request, res: Response) => {
  const id: string = encodeURIComponent(req.params?.itemId as string);

  if (!req.body && !req.file) {
    throw createError("failed", 400, "Tida ada data yang bisa di update");
  }

  const payload: UpdateItemReq = { ...req.body, image: req.file?.buffer };
  const result = await updateItemById(id, payload);

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Berhasil memperbarui barang",
    data: result,
  });
});

export const createUnit = asyncHandler(async (req: Request, res: Response) => {
  const id: string = encodeURIComponent(req.params?.itemId as string);
  const result = await addNewUnit(id);

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Berhasil menambah unit baru",
    data: result,
  });
});

export const updateItemAvalible = asyncHandler(
  async (req: Request, res: Response) => {
    const payload: PutItemAvabilityReq = {
      itemId: encodeURIComponent(req.params.itemId as string),
      isAvalible: req.body.isAvalible,
    };

    const result = await putItemAvabilityById(payload);
    return res.status(200).json({
      status: "success",
      statusCode: 200,
      message: `Barang berhasil di ${result.isAvalible ? "aktifkan" : "non aktifkan"}`,
      data: result,
    });
  },
);

export const updateUnit = asyncHandler(async (req: Request, res: Response) => {
  const payload: UpdateUnitReq = {
    id: encodeURIComponent(req.params?.unitId as string),
    status: req.body?.status,
  };

  const result = await updateUnitById(payload);
  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Status unit berhasil di update",
    data: result,
  });
});

export const getUnit = asyncHandler(async (req: Request, res: Response) => {
  const unitId = encodeURIComponent(req.params?.unitId as string);

  const result = await getUnitSchedule(unitId);
  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Berhasil mengambil data schedule unit",
    data: result,
  });
});
