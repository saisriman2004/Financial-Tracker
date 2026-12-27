-- Per-user alert preferences for the notification bell.
ALTER TABLE "User" ADD COLUMN "notificationPrefs" JSONB;
