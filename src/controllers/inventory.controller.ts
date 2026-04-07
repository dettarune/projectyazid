import { Request, Response } from "express";
import { asyncHandler } from "../exceptions/async-handler.exception";
import { createError } from "../exceptions/error.exception";
import {
  CreateItemReq,
  UpdateItemReq,
} from "../dtos/inventory.dtos";
import {
  addNewCategory,
  addNewLocation,
  getAllCategory,
  getAllLocation,
  addNewItem,
  getItemById,
  deleteItemById,
  getAllItem,
  deleteLocationById,
  deleteCategoryById,
  updateItemByid,
} from "../services/inventory/item.service";
import { addNewUnit, deleteUnitById, updateUnitStatus } from "../services/inventory/unit.service";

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

export const deleteLocation = asyncHandler(async (req: Request, res: Response) => {
  const id: string = encodeURIComponent(req.params?.locationId as string);
  const result = await deleteLocationById(id);

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: `Location ${result} berhasil di hapus`,
    data: null
  });
});

export const deleteCategory = asyncHandler(async (req: Request, res: Response) => {
  const id: string = encodeURIComponent(req.params?.categoryId as string);
  const result = await deleteCategoryById(id);

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: `Category ${result} berhasil di hapus`,
    data: null
  });
});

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
  const result = await getAllItem();

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Berhasil mengambil data barang",
    data: result
  });
});

export const getItem = asyncHandler(async (req: Request, res: Response) => {
  const id: string = encodeURIComponent(req.params?.itemId as string);
  const result = await getItemById(id);

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: `Berhasil mengambil data ${result.name}`,
    data: result
  });
})

export const updateItem = asyncHandler(async (req: Request, res: Response) => {
  const id: string = encodeURIComponent(req.params?.itemId as string);
  
  if (!req.body && !req.file) {
    throw createError('failed', 400, 'Tida ada data yang bisa di update');
  };

  const payload: UpdateItemReq = { ...req.body, image: req.file?.buffer};
  const result = await updateItemByid(id, payload);

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Berhasil memperbarui barang",
    data: result
  });
})

export const deleteItem = asyncHandler(async (req: Request, res: Response) => {
  const id: string = encodeURIComponent(req.params?.itemId as string);
  const result = await deleteItemById(id);

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: `${result} berhasil di hapus`,
    data: null,
  });
});

export const createUnit = asyncHandler(async (req: Request, res: Response) => {
  const id: string = encodeURIComponent(req.params?.itemId as string);
  const result = await addNewUnit(id);

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Berhasil menambah unit baru",
    data: result
  });
})

export const deleteUnit = asyncHandler(async (req: Request, res: Response) => {
  const id: string = encodeURIComponent(req.params?.unitId as string);
  const result = await deleteUnitById(id);

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: `Unit ${result} berhasil dihapus`,
    data: null,
  });
});

export const updateUnit = asyncHandler(async (req: Request, res: Response) => {
  const id: string = encodeURIComponent(req.params?.unitId as string);
  const payload = { id, ...req.body };

  const result = await updateUnitStatus(payload);

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Unit berhasil di perbarui",
    data: result,
  });
});