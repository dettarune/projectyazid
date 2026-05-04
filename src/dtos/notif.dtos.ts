import Joi from "joi";

export type CreateFCMToken = {
    token: string;
    user_id: string;
};

export type CreateNotifReq = {
    user_id: string;
    title: string;
    body: string;
    loanId?: string;
}

export const fcmTokenSchema = Joi.object({
    token: Joi.string().required().messages({
        'any.required': 'FCM Token wajib diisi',
        'string.empty': 'FCM Token tidak boleh kosong'
    }),
});