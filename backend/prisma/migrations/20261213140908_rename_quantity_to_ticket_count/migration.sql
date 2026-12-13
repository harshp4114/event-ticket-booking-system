-- rename keeps existing booking counts; prisma's default drop + add would lose them
ALTER TABLE "Booking" RENAME COLUMN "quantity" TO "ticketCount";
