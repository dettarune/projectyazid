/*
  Warnings:

  - The values [dibooking,dipinjam] on the enum `UnitStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "UnitStatus_new" AS ENUM ('tersedia', 'perbaikan');
ALTER TABLE "public"."Items_Units" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Items_Units" ALTER COLUMN "status" TYPE "UnitStatus_new" USING ("status"::text::"UnitStatus_new");
ALTER TYPE "UnitStatus" RENAME TO "UnitStatus_old";
ALTER TYPE "UnitStatus_new" RENAME TO "UnitStatus";
DROP TYPE "public"."UnitStatus_old";
ALTER TABLE "Items_Units" ALTER COLUMN "status" SET DEFAULT 'tersedia';
COMMIT;

-- AlterTable
ALTER TABLE "Loan" ALTER COLUMN "borrowedDate" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "returnDate" SET DATA TYPE TIMESTAMPTZ;
