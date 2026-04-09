import Joi from "joi";

export type LoanStatusReq = "pending" | "dipinjam" | "dikembalikan" | "ditolak";
export type LoanStatusRes = "pending" | "dipinjam" | "dikembalikan" | "ditolak" | "terlambat";

export type LoanRequest = {
  userId: string;
  unitId: string;
  purpose: string;
  borrowedDate: string;
  returnDate: string;
  status?: LoanStatusReq;
};
type UserData = {
  username: string;
  phone: string;
};
type ItemData = {
  name: string;
};
type UnitData = {
  itemUnitCode: string;
  item: ItemData;
};
export type LoanResponse = {
  id: string;
  loanCode: string;
  user: UserData;
  unit: UnitData;
  borrowedDate: string;
  returnDate: string;
  status: LoanStatusRes;
};

export const loanSchema = Joi.object({
  unitId: Joi.string().required().messages({
    "string.empty": "unitId tidak boleh kosong",
    "any.required": "unitId wajib diisi",
  }),
  purpose: Joi.string().required().messages({
    "string.empty": "purpose tidak boleh kosong",
    "any.required": "purpose wajib diisi",
  }),
  borrowedDate: Joi.date().required().messages({
    "date.base": "borrowedDate harus berupa tanggal",
    "any.required": "borrowedDate wajib diisi",
  }),
  returnDate: Joi.date().required().messages({
    "date.base": "returnDate harus berupa tanggal",
    "any.required": "returnDate wajib diisi",
  }),
});
