/*
  Warnings:

  - You are about to drop the `_DrinkToOrder` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "_DrinkToOrder" DROP CONSTRAINT "_DrinkToOrder_A_fkey";

-- DropForeignKey
ALTER TABLE "_DrinkToOrder" DROP CONSTRAINT "_DrinkToOrder_B_fkey";

-- DropTable
DROP TABLE "_DrinkToOrder";

-- CreateTable
CREATE TABLE "OrderDrink" (
    "orderId" INTEGER NOT NULL,
    "drinkId" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "subtotal" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "OrderDrink_pkey" PRIMARY KEY ("orderId","drinkId")
);

-- AddForeignKey
ALTER TABLE "OrderDrink" ADD CONSTRAINT "OrderDrink_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderDrink" ADD CONSTRAINT "OrderDrink_drinkId_fkey" FOREIGN KEY ("drinkId") REFERENCES "Drink"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
