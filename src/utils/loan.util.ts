import { LoanStatusReq, LoanStatusRes } from "../dtos/loan.dto";

export function makeLoanCode(): string {
  const now = new Date();

  const dateString = `${now.getFullYear()}${now.getMonth()}${now.getDay()}`;
  const randomNumber = String(Math.floor(Math.random() * 1000)).padStart(
    3,
    "0",
  );

  return `#PJ-${dateString}-${randomNumber}`;
}

export const getLoanStatus = (loan: {
  status: LoanStatusReq;
  returnDate: Date;
}): LoanStatusRes => {
  const now = new Date();

  if (loan.status == "dipinjam" && now > loan.returnDate) {
    return "terlambat";
  }

  return loan.status;
};
