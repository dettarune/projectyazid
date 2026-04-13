import { Request, Response } from "express";
import { asyncHandler } from "../exceptions/async-handler.exception";
import { createError } from "../exceptions/error.exception";
import {
  CreateItemReq,
  PutCategoryReq,
  PutItemAvalibleDTO,
  PutLocationReq,
  UpdateItemReq,
} from "../dtos/inventory.dtos";
import {
  addNewCategory,
  addNewLocation,
  getAllCategory,
  getAllLocation,
  addNewItem,
  getItemById,
  getAllItem,
  updateItemByid,
  updateCategoryById,
  updateLocationById,
  putItemAvalibleById,
} from "../services/inventory/item.service";
import { addNewUnit } from "../services/inventory/unit.service";
import logger from "../configs/logger.config";
import { getUserFromJWT } from "../utils/auth.util";
import { UserRole } from "@prisma/client";

export const createCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const { categoryName } = req.body;

    const result = await addNewCategory(categoryName);

    return res.status(200).json({
      status: "success",
      statusCode: 200,
      message: "Category berhasil ditambah",
      data: result,
    });
  },
);

export const createLocation = asyncHandler(
  async (req: Request, res: Response) => {
    const { locationName } = req.body;

    const result = await addNewLocation(locationName);

    return res.status(200).json({
      status: "success",
      statusCode: 200,
      message: "Category berhasil ditambah",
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

export const updateLocation = asyncHandler(
  async (req: Request, res: Response) => {
    const payload: PutLocationReq = {
      id: encodeURIComponent(req.params?.locationId as string),
      locationName: req.body.locationName,
    };

    const result = await updateLocationById(payload);
    return res.status(200).json({
      status: "success",
      statusCode: 200,
      message: "Location berhasil diupdate",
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
  const result = await updateItemByid(id, payload);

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
    const payload: PutItemAvalibleDTO = {
      id: encodeURIComponent(req.params.itemId as string),
      isAvalible: req.body.isAvalible,
    };
    logger.debug(`payload: ${JSON.stringify(payload)}`);

    const result = await putItemAvalibleById(payload);
    return res.status(200).json({
      status: "success",
      statusCode: 200,
      message: `Barang berhasil di ${result.isAvalible ? "aktifkan" : "non aktifkan"}`,
      data: result,
    });
  },
);
