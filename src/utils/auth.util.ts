import logger from "../configs/logger.config";
import jwt from "jsonwebtoken";

export const makeRandomId = (length: number): string => {
  let id = "";
  const char = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  for (let i = 0; i < length; i++) {
    id += char.charAt(Math.floor(Math.random() * char.length));
  }
  return id;
};

export const makeUserPassword = (username: string): string => {
  const randId = makeRandomId(6);
  const pw = `${randId}:${username}`;

  return pw;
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
    logger.info(`create acces token error: ${err.message}`);
    throw err;
  }
};
