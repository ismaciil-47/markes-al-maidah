-- CreateEnum
CREATE TYPE "SubcisStatus" AS ENUM ('PENDING', 'COMPLETED', 'REVIEWED');

-- AlterTable
ALTER TABLE "Subcis" ADD COLUMN     "status" "SubcisStatus" NOT NULL DEFAULT 'PENDING',
ALTER COLUMN "level" DROP NOT NULL;
