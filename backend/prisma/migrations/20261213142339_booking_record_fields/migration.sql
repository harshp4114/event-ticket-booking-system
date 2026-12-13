-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('confirmed', 'cancelled');

-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "bookedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "status" "BookingStatus" NOT NULL DEFAULT 'confirmed',
ADD COLUMN     "totalPrice" INTEGER;

-- old bookings: best guess from event's current price, then make it required
UPDATE "Booking" b SET "totalPrice" = e."price" * b."ticketCount" FROM "Event" e WHERE e."id" = b."eventId";
ALTER TABLE "Booking" ALTER COLUMN "totalPrice" SET NOT NULL;
