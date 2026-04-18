import logger from "../../configs/logger.config";
import prisma from "../../configs/prisma-client.config";
import { LocationResponse, PutLocationReq } from "../../dtos/inventory.dtos";
import { createError } from "../../exceptions/error.exception";

export const addNewLocation = async (
  locationName: string,
): Promise<LocationResponse> => {
  try {
    const isLocationExist = await prisma.location.findUnique({
      where: { locationName },
    });

    if (isLocationExist) throw createError("failed", 409, "Lokasi sudah ada");

    return await prisma.location.create({
      data: { locationName },
      select: { id: true, locationName: true },
    });
  } catch (err: any) {
    logger.error(`addNewLocation service error: ${err.message}`);
    throw err;
  }
};

export const getAllLocation = async (): Promise<LocationResponse[]> => {
  try {
    return await prisma.location.findMany({
      select: { id: true, locationName: true },
      orderBy: {
        created_at: 'desc'
      }
    });
  } catch (err: any) {
    logger.error(`getAllLocation service error: ${err.message}`);
    throw err;
  }
};

export const updateLocationById = async (
  payload: PutLocationReq,
): Promise<LocationResponse> => {
  try {
    const isLocationExist = await prisma.location.findUnique({
      where: { id: payload.id },
    });

    if (!isLocationExist)
      throw createError("failed", 404, "Location tidak ditemukan");

    return await prisma.location.update({
      where: { id: payload.id },
      data: { locationName: payload.locationName },
      select: { id: true, locationName: true },
    });
  } catch (err: any) {
    logger.error(`updateLocationById service error: ${err.message}`);
    throw err;
  }
};
