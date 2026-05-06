import Joi from "joi";

export type CategoryRes = {
  id: string;
  categoryName: string;
};

export type LocationRes = {
  id: string;
  locationName: string;
};

export type ImageRes = {
  imageUrl: string;
};

export type UnitRes = {
  id: string;
  itemUnitCode: string;
  status: string;
};

export type PutCategoryReq = {
  id: string;
  categoryName: string;
};

export type PatchLocationReq = {
  id: string;
  locationName?: string;
  isActive?: boolean;
}

export type CreateItemReq = {
  name: string;
  description: string;
  categoryId: string;
  locationId: string;
  image: Buffer;
  initialStock: number;
};

// export type ItemRes = {
//   id: string;
//   itemCode: string;
//   name: string;
//   description: string;
//   isAvalible: boolean;
//   category: CategoryRes;
//   location: LocationRes;
//   image: ImageRes;
//   avalibleUnit?: number
// };

export type ItemRes = {
  id: string;
  itemCode: string;
  name: string;
  description: string;
  isAvalible: boolean;
  category: CategoryRes;
  location: LocationRes;
  image: ImageRes;
  avalibleUnit?: number;
  totalUnit?: number;
  unit?: UnitRes[];
}

// export type ItemDetailResponse = {
//   id: string;
//   itemCode: string;
//   name: string;
//   description: string;
//   location: string;
//   category: string;
//   isAvalible: boolean;
//   image: string;
//   totalUnit: number;
//   unit: UnitResponse[];
// };

export type UpdateItemReq = {
  name?: string;
  description?: string;
  categoryId?: string;
  locationId?: string;
  image?: Buffer;
};

export type PutItemAvabilityReq = {
  itemId: string;
  isAvalible: boolean;
};

export type ItemAvabilityRes = {
  id: string;
  isAvalible: boolean;
  updated_at: Date;
};

export type UnitStatus = "tersedia" | "perbaikan";

export type UpdateUnitReq = {
  id: string;
  status: UnitStatus;
};

export const categorySchema = Joi.object({
  categoryName: Joi.string().max(20).required().messages({
    "string.empty": "Category name tidak boleh kosong",
    "string.max": "Category name maksimal 20 karakter",
    "any.required": "Category name wajib diisi",
  }),
});

export const locationSchema = Joi.object({
  locationName: Joi.string().max(20).required().messages({
    "string.empty": "Location name tidak boleh kosong",
    "string.max": "Location name maksimal 20 karakter",
    "any.required": "Location name wajib diisi",
  }),
});

export const itemSchema = Joi.object({
  name: Joi.string().min(3).max(50).required().messages({
    "string.empty": "name tidak boleh kosong",
    "string.min": "name minimal 3 karakter",
    "string.max": "name maksimal 50 karakter",
    "any.required": "name wajib diisi",
  }),
  description: Joi.string().max(100).allow("", null).messages({
    "string.max": "description maksimal 100 karakter",
  }),
  categoryId: Joi.string().required().messages({
    "string.empty": "categoryId tidak boleh kosong",
    "any.required": "categoryId wajib diisi",
  }),
  locationId: Joi.string().required().messages({
    "string.empty": "locationId tidak boleh kosong",
    "any.required": "locationId wajib diisi",
  }),
  initialStock: Joi.number().integer().min(1).required().messages({
    "number.base": "unitAwal harus angka",
    "number.min": "unitAwal minimal 1",
    "any.required": "unitAwal wajib diisi",
  }),
});

export const unitStatusSchema = Joi.object({
  status: Joi.string()
    .valid("tersedia", "perbaikan")
    .required()
    .messages({
      "any.required": `"status" wajib diisi`,
      "any.only": `Harus salah satu dari: tersedia, perbaikan`,
    }),
});

export const updateItemSchema = Joi.object({
  name: Joi.string().min(3).max(50).messages({
    "string.empty": "name tidak boleh kosong",
    "string.min": "name minimal 3 karakter",
    "string.max": "name maksimal 50 karakter",
    "any.required": "name wajib diisi",
  }),
  description: Joi.string().max(100).allow("", null).messages({
    "string.max": "description maksimal 100 karakter",
  }),
  categoryId: Joi.string().messages({
    "string.empty": "categoryId tidak boleh kosong",
  }),
  locationId: Joi.string().messages({
    "string.empty": "locationId tidak boleh kosong",
  }),
});

export const putItemAvalibleSchema = Joi.object({
  isAvalible: Joi.boolean().required().messages({
    "boolean.base": "isAvalible harus boolean",
    "any.required": "isAvalible wajib diisi",
  }),
});
