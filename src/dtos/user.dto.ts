import Joi, { ObjectSchema } from "joi";

export type UserRole = "user" | "admin";

export type CreateUserReq = {
  username: string;
  email: string;
  phone: string;
  role: UserRole;
};

export type UserResponse = {
  id: string,
  username: string;
  email: string;
  phone: string;
  role: UserRole;
};

export const userSchema: ObjectSchema = Joi.object({
  username: Joi.string().min(3).max(20).required().messages({
    "string.min": "Username minimal 3 karakter",
    "string.max": "Username maksimal 20 karakter",
    "any.required": "Username wajib diisi",
  }),
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .required()
    .messages({
      "string.email": "Format email tidak valid",
      "any.required": "Email wajib diisi",
    }),
  phone: Joi.string()
    .pattern(/^(?:\+62|62|08)[0-9]{8,11}$/)
    .required()
    .messages({
      "string.pattern.base": "Nomor HP tidak valid",
      "any.required": "Nomor HP wajib diisi",
    }),
  role: Joi.string().valid("user", "admin").required().messages({
    "any.only": "Role harus user atau admin",
    "any.required": "Role wajib diisi",
  }),
});
