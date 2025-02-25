/*
  Warnings:

  - Added the required column `size` to the `Drink` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Drink" ADD COLUMN     "size" TEXT NOT NULL;
