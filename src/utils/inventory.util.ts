import { ItemDetailResponse, ItemResponse } from "../dtos/inventory.dtos";

export const makeItemCode = (itemName: string): string => {
  const itemFirstChar = itemName.slice(0, 3).toUpperCase();
  const randNumber = Math.floor(100 + Math.random() * 900);

  return `INV-${itemFirstChar}-${randNumber}`;
};

export const makeUnitCode = (itemCode: string, iteration: number): string => {
  return `${itemCode}-${iteration}`;
};

export const mapItemToResponse = (item: any): ItemResponse => ({
  id: item.id,
  itemCode: item.itemCode,
  name: item.name,
  description: item.description,
  image: item.image.imageUrl,
  category: item.category.categoryName,
  location: item.location.locationName,
});

export const mapItemDetailToResponse = (item: any): ItemDetailResponse => {
  return {
    id: item.id,
    itemCode: item.itemCode,
    name: item.name,
    description: item.description,
    location: item.location,
    category: item.category,
    image: item.image,
    unit: item.Items_Units,
    totalUnit: item._count.Items_Units,
  };
};

export const generateUnits = (
  itemId: string,
  itemCode: string,
  length: number,
) => {
  return Array.from({ length }).map((_, i) => ({
    itemId,
    itemUnitCode: makeUnitCode(itemCode, i + 1),
    sequence: i + 1,
  }));
};
