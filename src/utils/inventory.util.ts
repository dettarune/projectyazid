export const makeItemCode = (itemName: string): string => {
  const itemFirstChar = itemName.slice(0, 3).toUpperCase();
  const randNumber = Math.floor(100 + Math.random() * 900);

  return `INV-${itemFirstChar}-${randNumber}`;
};

export const makeUnitCode = (itemCode: string, iteration: number): string => {
  return `${itemCode}-${iteration}`;
};