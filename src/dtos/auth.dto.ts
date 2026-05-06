import Joi, { ObjectSchema } from "joi";
import { UserRole } from "./user.dto";

export type LoginReq = {
    username: string,
    password: string
};

export type LoginRes = {
  accesToken: string;
  role: UserRole;
};

export type ResetPassReq = {
    userId: string;
    passwordLama: string,
    passwordBaru: string
};

export const loginSchema: ObjectSchema = Joi.object({
    username: Joi.string().min(3).max(20).required().messages({
        "string.min": "Username minimal 3 karakter",
        "string.max": "Username maksimal 20 karakter",
        "string.empty": "Username tidak boleh kosong",
        "any.required": "Username wajib diisi",
    }),
    password: Joi.string().required().messages({
        "string.empty": "Password tidak boleh kosong",
        "any.required": "Password wajib diisi"
    })
});

export const resetPasswordSchema: ObjectSchema = Joi.object({
    passwordLama: Joi.string().required().messages({
        "string.empty": "Password lama tidak boleh kosong",
        "any.required": "Password lama wajib diisi"
    }),
    passwordBaru: Joi.string().required().messages({
        "string.empty": "Password baru tidak boleh kosong",
        "any.required": "Password baru wajib diisi"
    }),
});
