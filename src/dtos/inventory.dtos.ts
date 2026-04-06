import Joi from "joi";

export type CategoryResponse = {
    id: string,
    categoryName: string
};

export type LocationResponse = {
    id: string,
    locationName: string
};

export type ItemRequest = {
    name: string,
    description: string,
    categoryId: string,
    locationId: string,
    image: Buffer,
    unitAwal: number
};
export type UpdateItem = {
    name?: string,
    description?: string,
    categoryId?: string,
    locationId?: string,
    image?: Buffer,
};

export type ItemResponse = {
    id: string,
    itemCode: string,
    name: string,
    description: string,
    category: string,
    location: string,
    imageUrl: string
}

export type UpdateUnitStatus = {
    id: string,
    status: "tersedia" | "dipinjam" | "maintanance",
}

export type UnitResponse = {
    id: string,
    itemUnitCode: string,
    status: string
}

export type ItemDetailResponse = {
    id: string,
    itemCode: string,
    name: string,
    description: string,
    location: string,
    category: string,
    imageUrl: string
    totalUnit: number,
    unit: UnitResponse[]
}

export const categorySchema = Joi.object({
    categoryName: Joi.string().max(20).required().messages({
        "string.empty": "Category name tidak boleh kosong",
        "string.max": "Category name maksimal 20 karakter",
        "any.required": "Category name wajib diisi",
    })
});

export const locationSchema = Joi.object({
    locationName: Joi.string().max(20).required().messages({
        "string.empty": "Location name tidak boleh kosong",
        "string.max": "Location name maksimal 20 karakter",
        "any.required": "Location name wajib diisi",
    })
});

export const itemSchema = Joi.object({
    name: Joi.string().min(3).max(50).required().messages({
        "string.empty": "name tidak boleh kosong",
        "string.min": "name minimal 3 karakter",
        "string.max": "name maksimal 50 karakter",
        "any.required": "name wajib diisi"
    }),
    description: Joi.string().max(100).allow("", null).messages({
        "string.max": "description maksimal 100 karakter",
    }),
    categoryId: Joi.string().required().messages({
        "string.empty": "categoryId tidak boleh kosong",
        "any.required": "categoryId wajib diisi"
    }),
    locationId: Joi.string().required().messages({
        "string.empty": "locationId tidak boleh kosong",
        "any.required": "locationId wajib diisi"
    }),
    unitAwal: Joi.number().integer().min(1).required().messages({
        "number.base": "unitAwal harus angka",
        "number.min": "unitAwal minimal 1",
        "any.required": "unitAwal wajib diisi"
    })
});

export const unitStatusSchema = Joi.object({
    status: Joi.string().valid("tersedia", "dipinjam", "maintanance").required().messages({
      "any.required": `"status" wajib diisi`,
      "any.only": `"status" harus salah satu dari: tersedia, dipinjam, maintanance`,
    }),
});

export const updateItemSchema = Joi.object({
    name: Joi.string().min(3).max(50).messages({
        "string.empty": "name tidak boleh kosong",
        "string.min": "name minimal 3 karakter",
        "string.max": "name maksimal 50 karakter",
        "any.required": "name wajib diisi"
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
})