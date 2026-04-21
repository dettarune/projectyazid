-- CreateEnum
CREATE TYPE "DamageReportStatus" AS ENUM ('pending', 'diproses', 'selesai');

-- CreateTable
CREATE TABLE "DamageReport" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "itemUnitId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" "DamageReportStatus" NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DamageReport_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "DamageReport" ADD CONSTRAINT "DamageReport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DamageReport" ADD CONSTRAINT "DamageReport_itemUnitId_fkey" FOREIGN KEY ("itemUnitId") REFERENCES "Items_Units"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
