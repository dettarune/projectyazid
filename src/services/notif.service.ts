import logger from "../configs/logger.config";
import prisma from "../configs/prisma-client.config";

type CreateNotifDTO = {
  user_id: string;
  title: string;
  description: string;
  type: "inventaris" | "damage_report";
  status?: boolean;
};

export const createNotif = async (payload: CreateNotifDTO) => {
  try {
    return await prisma.notifications.create({
      data: { ...payload, status: false },
    });
  } catch (err: any) {
    logger.error(`createNotif service error: ${err.message}`);
    throw err;
  }
};

export const getNotifByUserId = async (
  user_id: string,
): Promise<CreateNotifDTO[]> => {
  try {
    return await prisma.notifications.findMany({
      where: { user_id },
      select: {
        id: true,
        user_id: true,
        title: true,
        description: true,
        type: true,
        status: true,
      },
      take: 10,
      orderBy: {
        created_at: "desc",
      },
    });
  } catch (err: any) {
    logger.error(`getNotifByUserId service error: ${err.message}`);
    throw err;
  }
};

export const readNotifById = async (id: string): Promise<CreateNotifDTO> => {
  try {
    return await prisma.notifications.update({
      where: { id },
      data: {
        status: true,
      },
      select: {
        id: true,
        user_id: true,
        title: true,
        description: true,
        type: true,
        status: true,
      },
    });
  } catch (err: any) {
    logger.error(`readNotifById service error: ${err.message}`);
    throw err;
  }
};
