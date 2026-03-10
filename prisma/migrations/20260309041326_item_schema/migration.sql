-- CreateEnum
CREATE TYPE "ItemDetailStatus" AS ENUM ('tersedia', 'dipinjam');

-- CreateTable
CREATE TABLE "Master_Items" (
    "id" TEXT NOT NULL,
    "master_inv_code" TEXT NOT NULL,
    "item_name" TEXT NOT NULL,
    "item_description" TEXT NOT NULL,
    "img_url" TEXT NOT NULL,
    "img_public_id" TEXT NOT NULL,
    "location_id" TEXT NOT NULL,
    "category_id" TEXT NOT NULL,

    CONSTRAINT "Master_Items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Locations" (
    "id" TEXT NOT NULL,
    "location_name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Locations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Categorys" (
    "id" TEXT NOT NULL,
    "category_name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Categorys_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Items_Details" (
    "id" TEXT NOT NULL,
    "master_item_id" TEXT NOT NULL,
    "item_inv_code" TEXT NOT NULL,
    "status" "ItemDetailStatus" NOT NULL DEFAULT 'dipinjam',

    CONSTRAINT "Items_Details_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Master_Items_master_inv_code_key" ON "Master_Items"("master_inv_code");

-- CreateIndex
CREATE UNIQUE INDEX "Locations_location_name_key" ON "Locations"("location_name");

-- CreateIndex
CREATE UNIQUE INDEX "Categorys_category_name_key" ON "Categorys"("category_name");

-- CreateIndex
CREATE UNIQUE INDEX "Items_Details_item_inv_code_key" ON "Items_Details"("item_inv_code");

-- AddForeignKey
ALTER TABLE "Master_Items" ADD CONSTRAINT "Master_Items_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "Locations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Master_Items" ADD CONSTRAINT "Master_Items_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "Categorys"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Items_Details" ADD CONSTRAINT "Items_Details_master_item_id_fkey" FOREIGN KEY ("master_item_id") REFERENCES "Master_Items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
