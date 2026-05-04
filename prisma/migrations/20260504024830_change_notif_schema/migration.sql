/*
  Warnings:

  - You are about to drop the column `description` on the `Notifications` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `Notifications` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `Notifications` table. All the data in the column will be lost.
  - Added the required column `body` to the `Notifications` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Notifications" DROP COLUMN "description",
DROP COLUMN "status",
DROP COLUMN "type",
ADD COLUMN     "body" TEXT NOT NULL,
ADD COLUMN     "isRead" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "FCM_Token" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FCM_Token_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FCM_Token_token_key" ON "FCM_Token"("token");

-- AddForeignKey
ALTER TABLE "FCM_Token" ADD CONSTRAINT "FCM_Token_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
