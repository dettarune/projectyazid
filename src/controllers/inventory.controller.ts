import { Request, Response } from "express";
import { asyncHandler } from "../exceptions/async-handler.exception";
import { createError } from "../exceptions/error.exception";
import { validatePayload } from "../utils/validation.util";
import {
  categorySchema,
  locationSchema,
  itemSchema,
} from "../dtos/inventory.dtos";
import {
  addNewCategory,
  addNewLocation,
  getAllCategory,
  getAllLocation,
  addNewItem,
} from "../services/inventory.service";

export const createCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const { categoryName } = validatePayload(
      categorySchema,
      req.body,
      "createCategory",
    );
    const result = await addNewCategory(categoryName);

    return res.status(200).json({
      status: "success",
      statusCode: 200,
      message: "Berhasil menambah category baru",
      data: result,
    });
  },
);

export const createLocation = asyncHandler(
  async (req: Request, res: Response) => {
    const { locationName } = validatePayload(
      locationSchema,
      req.body,
      "createLocation",
    );

    const result = await addNewLocation(locationName);

    return res.status(200).json({
      status: "success",
      statusCode: 200,
      message: "Berhasil menambah lokasi baru",
      data: result,
    });
  },
);

export const getCategorys = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await getAllCategory();

    if (result.length < 0) {
      return res.status(200).json({
        status: "success",
        statusCode: 200,
        message: "Belum ada data category",
        data: result,
      });
    }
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

    if (result.length < 0) {
      return res.status(200).json({
        status: "success",
        statusCode: 200,
        message: "Belum ada data lokasi",
        data: result,
      });
    }
    return res.status(200).json({
      status: "success",
      statusCode: 200,
      message: "Berhasil mengambil data lokasi",
      data: result,
    });
  },
);

export const addNewItemController = asyncHandler(
  async (req: Request, res: Response) => {
    const validated = validatePayload(itemSchema, req.body, "addNewItem");

    const file = req.file as Express.Multer.File | undefined;
    if (!file || !file.buffer) {
      throw createError("failed", 400, "File image wajib diupload");
    }

    const payload = {
    ...validated,
      image: file.buffer,
    };

    const result = await addNewItem(payload);

    return res.status(201).json({
      status: "success",
      statusCode: 201,
      message: "Berhasil menambah item baru",
      data: result,
    });
  },
);