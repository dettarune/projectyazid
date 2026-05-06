import Joi from "joi";
import { UserRole } from "./user.dto";

type notifType = 'loan' | 'damage';

export type CreateFCMToken = {
    token: string;
    userId: string;
}

export type SendNotifReq = {
    title: string;
    body: string;
    userId?: string;
    loanId?: string;
    type?: notifType;
}

export type GetNotifReq = {
    userId: string;
    role: UserRole;
}

export type GetNotifRes = {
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