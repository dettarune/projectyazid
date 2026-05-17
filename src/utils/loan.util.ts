import { LoanDetailRes, LoanStatusReq, LoanStatus } from "../dtos/loan.dto";

export function makeLoanCode(): string {
  const now = new Date();

  const dateString =
    `${now.getFullYear()}` +
    `${String(now.getMonth() + 1).padStart(2, "0")}` +
    `${String(now.getDate()).padStart(2, "0")}`;

  const randomNumber = String(
    Math.floor(1000 + Math.random() * 9000),
  );

  return `#PJ-${dateString}-${randomNumber}`;
}

export const formatDate = (dateInput: string | Date): string => {
  const date = new Date(dateInput);

  if (isNaN(date.getTime())) {
    return "Invalid date";
  }

  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",

    hour: "2-digit",
    minute: "2-digit",
  });
};

export const normalizeDate = (date: Date) => {
  date.setHours(0, 0, 0, 0);
  return date;
};

export const getLoanStatus = (loan: {
  status: LoanStatusReq;
  returnDate: Date;
}): LoanStatus => {
  const now = new Date();

  if (loan.status == "dipinjam" && now > loan.returnDate) {
    return "terlambat";
  }

  return loan.status;
};

export const mapLoanDetail = (
  loan: any,
  role: "admin" | "user",
): LoanDetailRes => {
  const base = {
    id: loan.id,
    status: loan.status,
    loanCode: loan.loanCode,
    borrowedDate: formatDate(loan.borrowedDate),
    returnDate: formatDate(loan.returnDate),

    unit: {
      id: loan.unit.id,
      itemUnitCode: loan.unit.itemUnitCode,
      status: loan.unit.status,
      item: {
        name: loan.unit.item.name,
        location: loan.unit.item.location.locationName,
        image: loan.unit.item.image?.imageUrl ?? null,
      },
    },
  };

  if (role === "admin") {
    return {
      ...base,
      user: loan.user,
      purpose: loan.purpose,
    };
  }

  return base;
};
