import { Application } from "express";
import swaggerUi from "swagger-ui-express";
import docs from "../../docs/swagger.json";

export const setupSwagger = (app: Application) => {
    app.use("/docs", swaggerUi.serve, swaggerUi.setup(docs));
};