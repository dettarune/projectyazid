import Joi from "joi";

export type CreateFCMToken = {
    token: string;
    user_id: string;
};

export type UserNotifReq = {
    user_id: string;
    title: string;
    body: string;
    loanId?: string;
}

export type AdminNotifReq = {
    title: string;
    body: string;
    loanId: string;
}

export type NotifReq = {
    id: string;
    title: string;
    body: string;
    isRead: boolean;
}

export const fcmTokenSchema = Joi.object({
    token: Joi.string().required().messages({
        'any.required': 'FCM Token wajib diisi',
        'string.empty': 'FCM Token tidak boleh kosong'
    }),
});