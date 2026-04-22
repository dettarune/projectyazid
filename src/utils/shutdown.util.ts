import { Server } from "http";
import logger from "../configs/logger.config";
import prisma from "../configs/prisma-client.config";

export const gracefulShutdown = (server: Server) => {
    const shutdown = (signal: string) => {
        logger.info(`Signal received. Shuting down server...`);

        server.close(async () => {
            try {
                await prisma.$disconnect();
                logger.info('Prisma disconnected');
                process.exit(0);
            } catch (err: any) {
                logger.info(`Failed to disconnect Prisma err: ${err.message}`);
                process.exit(1);
            }
        });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
};