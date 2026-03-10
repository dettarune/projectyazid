import logger from "../configs/logger.config";
import prisma from "../configs/prisma-client.config";
import { UserRequest, UserResponse } from "../dtos/user.dto";
import { createError } from "../exceptions/error.exception";
import { makeUserPassword } from "../utils/auth.util";
import { hashPassword } from "../utils/hash.util";
import { sendUserCredential } from "./mail.service";

export const createNewUser = async (
  payload: UserRequest,
): Promise<UserResponse> => {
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
        id: true,
        username: true,
        email: true,
        phone: true,
        role: true,
      },
    });

    await sendUserCredential(username, plainPassword, email);

    return newUser;
  } catch (err: any) {
    logger.error(`User service error ${err.message}`);
    throw err;
  }
};

export const deleteUserById = async (userId: string): Promise<string> => {
  try {
    const isUserExist = await prisma.user.findFirst({
      where: { id: userId },
    });

    if (!isUserExist) {
      logger.warn("Process failed user not found");
      throw createError("failed", 404, "Akun tidak ditemukan");
    }

    const deleteUserData = await prisma.user.delete({
      where: { id: userId },
    });

    return deleteUserData.username;
  } catch (err: any) {
    logger.error(`User service error: ${err.message}`);
    throw err;
  }
};

export const getUsersList = async (): Promise<UserResponse[]> => {
  try {
    const getUsersData = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        phone: true,
        role: true,
      },
    });

    return getUsersData;
  } catch (err: any) {
    logger.error(`User service error: ${err.message}`);
    throw err;
  }
};

export const getProfileById = async (userId: string): Promise<UserResponse> => {
  try {
    const userProfile = await prisma.user.findFirst({
      where: {
        id: userId,
      },
      select: {
        id: true,
        username: true,
        email: true,
        phone: true,
        role: true,
      },
    });

    if (!userProfile) {
      logger.warn("Process failed user not found");
      throw createError("failed", 404, "Akun tidak ditemukan");
    }

    return userProfile;
  } catch (err: any) {
    logger.error(`User service error: ${err.message}`);
    throw err;
  }
};
