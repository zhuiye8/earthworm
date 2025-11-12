import { createId } from "@paralleldrive/cuid2";
import { integer, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const ttsCache = pgTable("tts_cache", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => createId()),
  cacheKey: varchar("cache_key", { length: 255 }).notNull().unique(),
  text: text("text").notNull(),
  voiceName: varchar("voice_name", { length: 50 }).notNull(),
  audioData: text("audio_data").notNull(), // Base64编码的音频数据
  audioSize: integer("audio_size").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
