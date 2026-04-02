import { Request } from "express";
import logger from "../configs/logger.config";
import jwt from "jsonwebtoken";

export const makeUserPassword = (length: number): string => {
  let rawPassword = "";
  const char = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  for (let i = 0; i < length; i++) {
    rawPassword += char.charAt(Math.floor(Math.random() * char.length));
  }
  return rawPassword;
};

const JWT_SECRET: string = String(process.env.JWT_SECRET);
const JWT_EXPIRE = process.env.JWT_EXPIRES;

export const createAccesToken = (
  userId: string,
  username: string,
  role: "user" | "admin",
) => {
  try {
    const token = jwt.sign(
      {
        id: userId,
        username,
        role,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRE as jwt.SignOptions["expiresIn"] },
    );
    return token;
  } catch (err: any) {
    logger.error(`create acces token error: ${err.message}`);
    throw err;
  }
};

export const verifyAccesToken = (token: string) => {
    try {
        const decodeToken = jwt.verify(token, JWT_SECRET);
        return decodeToken;
    } catch (err: any) {
        logger.error(`Failed to verify acces token ${err.message}`);
        return null;
    }
}

interface AuthRequest extends Request {
  user?: any;
};

interface UserPayload {
  id: string;
  username: string;
  role: string;
}

export const getUserFromJWT = (req: AuthRequest): UserPayload => {
  return req.user
};
