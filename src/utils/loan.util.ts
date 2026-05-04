import { LoanDetailRes, LoanStatusReq, LoanStatus } from "../dtos/loan.dto";

export function makeLoanCode(): string {
  const now = new Date();

  const dateString = `${now.getFullYear()}${now.getMonth()}${now.getDay()}`;
  const randomNumber = String(Math.floor(Math.random() * 1000)).padStart(
    3,
    "0",
  );

  return `#PJ-${dateString}-${randomNumber}`;
}

export const getUnitErrMessage = (status?: string): string => {
  switch (status) {
    case "dipinjam":
      return "Unit sedang dipinjam";
    case "dibooking":
      return "Unit sudah dibooking";
    case "perbaikan":
      return "Unit sedang dalam perbaikan";
    default:
      return "Unit tidak tersedia";
  }
};

export const formatDate = (dateInput: string | Date): string => {
  const date = new Date(dateInput);

  if (isNaN(date.getTime())) {
    return "Invalid date";
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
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
    borrowedDate: loan.borrowedDate.toLocaleDateString(),
    returnDate: loan.returnDate.toLocaleDateString(),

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
