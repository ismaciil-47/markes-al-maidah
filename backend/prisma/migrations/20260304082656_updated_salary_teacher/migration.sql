/*
  Warnings:

  - Changed the type of `month` on the `TeacherSalary` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "TeacherSalary" ALTER COLUMN "status" SET DEFAULT 'UNPAID',
DROP COLUMN "month",
ADD COLUMN     "month" TIMESTAMP(3) NOT NULL;
