import Joi from "joi";
import { UserRole } from "./user.dto";

export type LoanStatusReq = "pending" | "dipinjam" | "dikembalikan" | "ditolak";
export type LoanStatus =
  | "pending"
  | "dipinjam"
  | "dikembalikan"
  | "ditolak"
  | "terlambat";
export type UnitStatus = "tersedia" | "dibooking" | "dipinjam" | "perbaikan";

export type LoanRequest = {
  userId: string;
  role: UserRole;
  unitId: string;
  purpose: string;
  borrowedDate: string;
  returnDate: string;
};
export type UserData = {
  username: string;
  phone?: string;
};
type ItemData = {
  name: string;
  location?: string;
  image?: string;
};
type UnitData = {
  itemUnitCode: string;
  status: UnitStatus;
  item: ItemData;
};
export type LoanResponse = {
  id: string;
  loanCode: string;
  user: UserData;
  unit: UnitData;
  borrowedDate: string;
  returnDate: string;
  status: LoanStatus;
};

export type RejectedLoanReq = {
  reason: string;
  loanId: string;
};

export type RejectedLoanRes = {
  id: string;
  loanCode: string;
  status: LoanStatus;
  reason: string;
};

export type LoanDetailReq = {
  loanId: string;
  role: UserRole;
};

export type LoanDetailRes = {
  id: string;
  status: LoanStatus;
  loanCode: string;
  borrowedDate: string;
  returnDate: string;
  user?: UserData; // For admin
  purpose?: string; // For admin
  unit: UnitData;
};

export type ConfirmReturnRes = {
  id: string,
  loanCode: string,
  returnedAt: string,
};

export const loanSchema = Joi.object({
  unitId: Joi.string().required().messages({
    "string.empty": "unitId tidak boleh kosong",
    "any.required": "unitId wajib diisi",
  }),
  userId: Joi.string().messages({
    "string.empty": "userId tidak boleh kosong"
  }),
  purpose: Joi.string().required().messages({
    "string.empty": "purpose tidak boleh kosong",
    "any.required": "purpose wajib diisi",
  }),
  borrowedDate: Joi.date().required().messages({
    "date.base": "borrowedDate harus berupa tanggal",
    "any.required": "borrowedDate wajib diisi",
  }),
  returnDate: Joi.date().greater(Joi.ref("borrowedDate")).required().messages({
    "date.base": "returnDate harus berupa tanggal",
    "date.greater": "returnDate harus setelah borrowedDate",
    "any.required": "returnDate wajib diisi",
  }),
});
