-- CreateEnum
CREATE TYPE "WishOrder" AS ENUM ('asc', 'desc');

-- CreateTable
CREATE TABLE "guests" (
    "id" UUID NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "slug" VARCHAR(200) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "guests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wishes" (
    "id" UUID NOT NULL,
    "guest_id" UUID NOT NULL,
    "message" VARCHAR(500) NOT NULL,
    "is_visible" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wishes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wedding_settings" (
    "id" UUID NOT NULL,
    "singleton_key" BOOLEAN NOT NULL DEFAULT true,
    "groom_name" VARCHAR(150) NOT NULL DEFAULT '',
    "bride_name" VARCHAR(150) NOT NULL DEFAULT '',
    "groom_parents" VARCHAR(255) NOT NULL DEFAULT '',
    "bride_parents" VARCHAR(255) NOT NULL DEFAULT '',
    "groom_description" TEXT NOT NULL DEFAULT '',
    "bride_description" TEXT NOT NULL DEFAULT '',
    "groom_photo" TEXT,
    "bride_photo" TEXT,
    "quote_text" TEXT NOT NULL DEFAULT '',
    "quote_source" VARCHAR(150) NOT NULL DEFAULT '',
    "invitation_text" TEXT NOT NULL DEFAULT '',
    "closing_text" TEXT NOT NULL DEFAULT '',
    "akad_at" TIMESTAMPTZ(6),
    "reception_at" TIMESTAMPTZ(6),
    "timezone" VARCHAR(64) NOT NULL DEFAULT 'Asia/Jakarta',
    "akad_venue" VARCHAR(255) NOT NULL DEFAULT '',
    "akad_address" TEXT NOT NULL DEFAULT '',
    "akad_maps_url" TEXT,
    "reception_venue" VARCHAR(255) NOT NULL DEFAULT '',
    "reception_address" TEXT NOT NULL DEFAULT '',
    "reception_maps_url" TEXT,
    "cover_image" TEXT,
    "music_url" TEXT,
    "wish_order" "WishOrder" NOT NULL DEFAULT 'desc',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "wedding_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gallery" (
    "id" UUID NOT NULL,
    "image_url" TEXT NOT NULL,
    "caption" VARCHAR(255),
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "gallery_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rate_limits" (
    "id" UUID NOT NULL,
    "key_hash" TEXT NOT NULL,
    "window_start" TIMESTAMPTZ(6) NOT NULL,
    "hit_count" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rate_limits_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "guests_slug_key" ON "guests"("slug");

-- CreateIndex
CREATE INDEX "idx_wishes_guest_id" ON "wishes"("guest_id");

-- CreateIndex
CREATE INDEX "idx_wishes_visible_created" ON "wishes"("is_visible", "created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "wedding_settings_singleton_key_key" ON "wedding_settings"("singleton_key");

-- CreateIndex
CREATE INDEX "idx_gallery_sort_order" ON "gallery"("sort_order" ASC, "created_at" ASC);

-- CreateIndex
CREATE INDEX "idx_rate_limits_window_start" ON "rate_limits"("window_start");

-- CreateIndex
CREATE UNIQUE INDEX "rate_limits_key_hash_window_start_key" ON "rate_limits"("key_hash", "window_start");

-- AddForeignKey
ALTER TABLE "wishes" ADD CONSTRAINT "wishes_guest_id_fkey" FOREIGN KEY ("guest_id") REFERENCES "guests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
