import logger from "../configs/logger.config";
import prisma from "../configs/prisma-client.config";
import { User } from "../dtos/user.dto";
import { createError } from "../exceptions/error.exception";
import { makeUserPassword } from "../utils/auth.util";
import { hashPassword } from "../utils/hash.util";
import { sendUserCredential } from "./mail.service";

export const createNewUser = async (payload: User): Promise<User> => {
  try {
    const { username, email, phone, role } = payload;

    const findDuplicateUser = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { email }, { phone }],
      },
    });

    if (findDuplicateUser) {
      const duplicateField =
        findDuplicateUser.username == username
          ? "username"
          : findDuplicateUser.email == email
            ? "email"
            : "no hp";

      logger.warn(`Process failed duplicate filed detected ${duplicateField}`);
      throw createError("failed", 409, `${duplicateField} sudah dipakai`);
    }

    const plainPassword: string = makeUserPassword(6);
    const hashedPassword: string = await hashPassword(plainPassword);

    const newUser = await prisma.user.create({
      data: {
        username,
        email,
        phone,
        password: hashedPassword,
        role,
      },
      select: {
        username: true,
        email: true,
        phone: true,
        role: true,
      }
    });
    
    await sendUserCredential(username, plainPassword, email);
    
    return newUser;
  } catch (err: any) {
    logger.error(`User service error ${err.message}`);
    throw err;
  }
};
