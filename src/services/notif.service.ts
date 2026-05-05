import admin from "../configs/firebase.config";
import logger from "../configs/logger.config";
import prisma from "../configs/prisma-client.config";
import {
  AdminNotifReq,
  CreateFCMToken,
  NotifReq,
  UserNotifReq,
} from "../dtos/notif.dtos";

export const saveFCMToken = async (payload: CreateFCMToken) => {
  try {
    return prisma.fCM_Token.upsert({
      where: { token: payload.token },
      update: {
        user_id: payload.user_id,
        token: payload.token,
      },
      create: payload,
      select: {
        id: true,
      },
    });
  } catch (err: any) {
    logger.error(`saveFCMToken service error: ${err.message}`);
  }
};

export const createNewNotif = async (payload: UserNotifReq) => {
  try {
    return prisma.notifications.create({
      data: { ...payload },
    });
  } catch (err: any) {
    logger.error(`createNewNotif service error: ${err.message}`);
  }
};

export const sendNotifToAdmin = async (
  payload: AdminNotifReq,
): Promise<void> => {
  try {
    const { loanId, ...anotherData } = payload;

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
        title: anotherData.title,
        body: anotherData.body,
      },
      data: {
        loanId: String(loanId),
      },
      tokens: token.map((t) => t.token),
    };

    const response = await admin.messaging().sendEachForMulticast(message);

    const uniqueUserIds = [...new Set(token.map((t) => t.user_id))];

    await prisma.notifications.createMany({
      data: uniqueUserIds.map((userId) => ({
        title: anotherData.title,
        body: anotherData.body,
        user_id: userId,
      })),
    });

    logger.info(
      `notification successfully send ${JSON.stringify(response.responses)}`,
    );
  } catch (err: any) {
    logger.error(`sendNotifToAdmin service error: ${err.message}`);
  }
};

export const sendNotifToUser = async (
  payload: UserNotifReq,
  type: "loan" | "damage",
): Promise<void> => {
  try {
    const tokenData = await prisma.fCM_Token.findFirst({
      where: { user_id: payload.user_id },
      orderBy: {
        created_at: "desc",
      },
      select: {
        token: true,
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
        role: String(type),
      },
      token: tokenData.token,
    };

    const response = await admin.messaging().send(message);
    await createNewNotif({
      title: payload.title,
      body: payload.body,
      user_id: payload.user_id,
    });

    logger.info("Notification sent", response);
  } catch (err: any) {
    logger.error(`sendNotifToUser service error: ${err.message}`);
  }
};

export const getNotifByUser = async (
  id: string,
  role: string,
): Promise<NotifReq[]> => {
  try {
    return await prisma.notifications.findMany({
      where:
        role === "admin"
          ? {
              user: {
                role: "admin",
              },
            }
          : {
              user_id: id,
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
    });
  } catch (err: any) {
    logger.error(`getNotifById service error: ${err.message}`);
    throw err;
  }
};
