import Joi from "joi";
import { UserData } from "./loan.dto";

export type CreateReportReq = {
  userId: string;
  itemUnitId: string;
  title: string;
};

type UnitData = {
  itemName: string;
  itemUnitCode: string;
};

type ReportStatus = "pending" | "diproses" | "selesai";

export type ReportResponse = {
  id: string;
  status: ReportStatus;
  user: UserData; // for detail
  unit: UnitData; // for detail to
  title: string;
};

export type PatchReportStatus = {
    id: string; // damage report id
    status: ReportStatus
};

export const createReportSchema = Joi.object({
    itemUnitId: Joi.string().required().messages({
      'string.empty': 'itemUnitId tidak boleh kosong',
      'any.required': 'itemUnitId wajib diisi'  
    }),
    title: Joi.string().max(200).required().messages({
        'string.max': 'title maksimal 200 karakter',
        'string.empty': 'title tidak boleh kosong',
        'any.required': 'titile wajib diisi'
    }),
});

export const patchReportStatusSchema = Joi.object({
    status: Joi.string().valid('pending', 'diproses', 'selesai').required().messages({
        'string.empty': 'status tidak boleh kosong',
        'any.only': 'status harus salah satu dari: pending, diproses, selesai',
        'any.required': 'status wajib diisi'
    })
});