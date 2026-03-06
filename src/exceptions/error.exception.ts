class AppError extends Error {
    public status: string;
    public statusCode: number;
    public error: unknown;
    constructor(status: string, statusCode: number, message: string, error: unknown = null) {
        super(message);
        this.status = status;
        this.statusCode = statusCode;
        this.error = error;
    }
};

export const isAppError = (err: any): err is AppError => {
    return err instanceof AppError;
};

export const createError = (status: string, statusCode: number, message: string, error: unknown = null) => {
    return new AppError(status, statusCode, message, error);
};