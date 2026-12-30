-- AlterTable
ALTER TABLE "guests" ADD COLUMN     "whatsapp" VARCHAR(30);

-- AlterTable
ALTER TABLE "wedding_settings" ADD COLUMN     "gift_address" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "gift_bank_accounts" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "gift_description" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "gift_enabled" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "gift_qr_image" TEXT,
ADD COLUMN     "gift_qr_label" VARCHAR(100) NOT NULL DEFAULT 'QRIS',
ADD COLUMN     "gift_title" VARCHAR(150) NOT NULL DEFAULT 'Tanda Kasih';
