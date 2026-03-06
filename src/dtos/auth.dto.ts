import Joi, { ObjectSchema } from "joi";

export type Login = {
    username: string,
    password: string
};

export const loginSchema: ObjectSchema = Joi.object({
    username: Joi.string().min(3).max(20).required().messages({
        "string.min": "Username minimal 3 karakter",
        "string.max": "Username maksimal 20 karakter",
        "any.required": "Username wajib diisi",
    }),
    password: Joi.string().required().messages({
        "any.required": "Password wajib diisi"
    })
});