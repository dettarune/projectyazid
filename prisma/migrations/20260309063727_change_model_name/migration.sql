/*
  Warnings:

  - You are about to drop the `Items_Details` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "ItemStatus" AS ENUM ('tersedia', 'dipinjam');

-- DropForeignKey
ALTER TABLE "Items_Details" DROP CONSTRAINT "Items_Details_master_item_id_fkey";

-- AlterTable
ALTER TABLE "Master_Items" ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- DropTable
DROP TABLE "Items_Details";

-- DropEnum
DROP TYPE "ItemDetailStatus";

-- CreateTable
CREATE TABLE "Items" (
    "id" TEXT NOT NULL,
    "master_item_id" TEXT NOT NULL,
    "item_inv_code" TEXT NOT NULL,
    "status" "ItemStatus" NOT NULL DEFAULT 'dipinjam',

    CONSTRAINT "Items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Items_item_inv_code_key" ON "Items"("item_inv_code");

-- AddForeignKey
ALTER TABLE "Items" ADD CONSTRAINT "Items_master_item_id_fkey" FOREIGN KEY ("master_item_id") REFERENCES "Master_Items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
