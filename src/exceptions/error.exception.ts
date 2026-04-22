import { Prisma } from "@prisma/client";

class AppError extends Error {
  public status: string;
  public statusCode: number;
  public error: unknown;
  constructor(
    status: string,
    statusCode: number,
    message: string,
    error: unknown = null,
  ) {
    super(message);
    this.status = status;
    this.statusCode = statusCode;
    this.error = error;
  }
}

export const isAppError = (err: any): boolean => {
  return err instanceof AppError;
};

export const isPrismaError = (err: any): boolean => {
  return (
    err instanceof Prisma.PrismaClientKnownRequestError ||
    err instanceof Prisma.PrismaClientUnknownRequestError ||
    err instanceof Prisma.PrismaClientValidationError ||
    err instanceof Prisma.PrismaClientRustPanicError ||
    err instanceof Prisma.PrismaClientInitializationError
  );
};

export const createError = (
  status: "success" | "failed",
  statusCode: number,
  message: string,
  error: unknown = null,
) => {
  return new AppError(status, statusCode, message, error);
};
