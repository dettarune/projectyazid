import logger from "../../configs/logger.config";
import prisma from "../../configs/prisma-client.config";
import { LocationRes, PatchLocationReq } from "../../dtos/inventory.dtos";
import { createError } from "../../exceptions/error.exception";

export const addNewLocation = async (
  locationName: string,
): Promise<LocationRes> => {
  try {
    const isLocationExist = await prisma.location.findUnique({
      where: { locationName },
    });

    if (isLocationExist) throw createError("failed", 409, "Lokasi sudah ada");

    return await prisma.location.create({
      data: { locationName },
      select: { id: true, locationName: true, isActive: true },
    });
  } catch (err: any) {
    logger.error(`addNewLocation service error: ${err.message}`);
    throw err;
  }
};

export const getAllLocation = async (): Promise<LocationRes[]> => {
  try {
    return await prisma.location.findMany({
      select: { id: true, locationName: true, isActive: true },
      orderBy: {
        created_at: "desc",
      },
    });
  } catch (err: any) {
    logger.error(`getAllLocation service error: ${err.message}`);
    throw err;
  }
};

export const patchLocationById = async (
  payload: PatchLocationReq,
): Promise<LocationRes> => {
  try {
    const isLocationExist = await prisma.location.findUnique({
      where: {
        id: payload.id,
      },
    });

    if (!isLocationExist)
      throw createError("failed", 404, "Location tidak ditemukan");

    if (payload.isActive === false) {
      const activeLoan = await prisma.loan.count({
        where: {
          status: {
            in: ["pending", "dipinjam"],
          },

          unit: {
            item: {
              locationId: payload.id,
            },
          },
        },
      });

      if (activeLoan > 0)
        throw createError(
          "failed",
          400,
          "Location tidak bisa di non aktifkan, masih ada unit yang dipinjam",
        );
    }

    const dataToUpdate: any = {};

    if (payload.locationName !== undefined)
      dataToUpdate.locationName = payload.locationName;
    if (payload.isActive !== undefined)
      dataToUpdate.isActive = payload.isActive;

    return await prisma.location.update({
      where: { id: payload.id },
      data: dataToUpdate,
      select: {
        id: true,
        locationName: true,
        isActive: true,
      },
    });
  } catch (err: any) {
    logger.error(`patchLocationById service error: ${err.message}`);
    throw err;
  }
};
