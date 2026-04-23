import { configDotenv } from "dotenv";
import express, { Application, NextFunction, Request, Response } from "express";
import logger from "./configs/logger.config";
import { errorHandler } from "./exceptions/error-handler.exception";
import v1Route from "./routes/v1.route";
import { setupSwagger } from "./configs/swagger.config";
import { gracefulShutdown } from "./utils/shutdown.util";

configDotenv();

const app: Application = express();

app.use(express.json());

app.use((req: Request, _: Response, next: NextFunction) => {
  logger.info(`${req.method} ${req.url} at ${new Date().toLocaleString()}`);
  next();
});

app.use("/images", express.static(`${process.cwd()}/public/images`));

app.get("/health", (_: Request, res: Response) => {
  res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Api is running",
  });
});

app.use("/api/v1", v1Route);

app.use(errorHandler);

const port: number = Number(process.env.PORT) || 3000;
setupSwagger(app);

const server = app.listen(port, () => {
  console.info(`Server is running on port ${port}`);
});

gracefulShutdown(server);