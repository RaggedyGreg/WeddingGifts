ALTER TABLE "Payment"
ADD COLUMN "externalOrderId" TEXT;

CREATE UNIQUE INDEX "Payment_externalOrderId_key"
ON "Payment"("externalOrderId");
