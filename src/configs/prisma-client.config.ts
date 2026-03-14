import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
    log: [
        { emit: "event", level: "query" },
        { emit: "event", level: "warn" },
        { emit: "event", level: "error" },
    ]
});

prisma.$connect()
    .then(() => console.info('Prisma succesfully connected'))
    .catch((e) => {
        console.error('Prisma failed to connected', e);
        process.exit(1);
    });

prisma.$on("query", (e) => {
    console.log("Query: ", e.query);
    console.log("Param: ", JSON.parse(e.params));
    console.log("Duration: ", e.duration + 'ms \n');
});

prisma.$on("warn", (e) => console.warn('Prisma warn: ', e));
prisma.$on("error", (e) => {
    console.error('Prisma error: ', e);
    process.exit(1);
});

export default prisma;