import admin from "../configs/firebase.config";
import logger from "../configs/logger.config";
import prisma from "../configs/prisma-client.config";
import {
  CreateFCMToken,
  GetNotifReq,
  GetNotifRes,
  SendNotifReq,
} from "../dtos/notif.dtos";
import { createError } from "../exceptions/error.exception";

export const saveFCMToken = async (payload: CreateFCMToken) => {
  try {
    return prisma.fCM_Token.upsert({
      where: { token: payload.token },
      update: {
        user_id: payload.userId,
        token: payload.token,
      },
      create: {
        user_id: payload.userId,
        token: payload.token,
      },
      select: {
        id: true,
      },
    });
  } catch (err: any) {
    logger.error(`saveFCMToken service error: ${err.message}`);
  }
};

export const sendNotifToAdmin = async (
  payload: SendNotifReq,
): Promise<void> => {
  try {
    const token = await prisma.fCM_Token.findMany({
      where: {
        user: {
          role: "admin",
        },
      },
      select: {
        user_id: true,
        token: true,
      },
    });

    if (token.length === 0) {
      logger.error(`No FCM token`);
      return;
    }

    const message = {
      notification: {
        title: payload.title,
        body: payload.body,
      },
      data: {
        loanId: String(payload.loanId ?? ""),
      },
      tokens: token.map((t) => t.token),
    };

    await admin.messaging().sendEachForMulticast(message);

    const uniqueUserIds = [...new Set(token.map((t) => t.user_id))];

    await prisma.notifications.createMany({
      data: uniqueUserIds.map((user) => ({
        title: payload.title,
        body: payload.body,
        user_id: user,
      })),
    });

    logger.info(`notification succesfully send to all admin`);
  } catch (err: any) {
    logger.error(`sendNotifToAdmin service error: ${err.message}`);
  }
};

export const sendNotifToUser = async (payload: SendNotifReq): Promise<void> => {
  try {
    const tokenData = await prisma.fCM_Token.findFirst({
      where: { user_id: payload.userId },
      orderBy: {
        created_at: "desc",
      },
      select: {
        token: true,
        user_id: true,
      },
    });

    if (!tokenData) {
      logger.warn("No FCM token");
      return;
    }

    const message = {
      notification: {
        title: payload.title,
        body: payload.body,
      },
      data: {
        loanId: String(payload.loanId),
        role: String(payload.type),
      },
      token: tokenData.token,
    };

    await admin.messaging().send(message);

    await prisma.notifications.create({
      data: {
        title: payload.title,
        body: payload.body,
        user_id: tokenData.user_id,
      },
    });

    logger.info(`notification succesfully send to user`);
  } catch (err: any) {
    logger.error(`sendNotifToUser service error: ${err.message}`);
  }
};

export const getNotifByUser = async (
  payload: GetNotifReq,
): Promise<GetNotifRes[]> => {
  try {
    return await prisma.notifications.findMany({
      where:
        payload.role === "admin"
          ? {
              user: {
                role: "admin",
              },
              isRead: false,
            }
          : {
              user_id: payload.userId,
              isRead: false,
            },
      select: {
        id: true,
        title: true,
        body: true,
        isRead: true,
      },
      orderBy: {
        created_at: "desc",
      },
      take: 10
    });
  } catch (err: any) {
    logger.error(`getNotifById service error: ${err.message}`);
    throw err;
  }
};

export const readNotifById = async (id: string): Promise<GetNotifRes> => {
  try {
    return await prisma.$transaction(async (tx) => {
      const isNotifExist = await tx.notifications.findUnique({
        where: { id }
      });

      if (!isNotifExist) throw createError('failed', 404, 'Notif tidak ditemukan');

      return await prisma.notifications.update({
        where: { id },
        data: {
          isRead: true
        },
        select: {
          id: true,
          title: true,
          body: true,
          isRead: true
        }
      })
    });
  } catch (err: any) {
    logger.error(`readNNotifById service error: ${err.message}`);
    throw err;
  }
}