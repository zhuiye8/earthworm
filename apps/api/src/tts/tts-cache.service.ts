import { Inject, Injectable, Logger } from "@nestjs/common";
import { ttsCache } from "@earthworm/schema";
import { eq } from "drizzle-orm";
import { createHash } from "crypto";

import { DB, DbType } from "../global/providers/db.provider";
import { TtsService } from "./tts.service";

@Injectable()
export class TtsCacheService {
  private readonly logger = new Logger(TtsCacheService.name);

  constructor(
    @Inject(DB) private db: DbType,
    private ttsService: TtsService,
  ) {}

  /**
   * 生成缓存键
   */
  private generateCacheKey(text: string, voiceName: string): string {
    return createHash("md5")
      .update(`${text}:${voiceName}`)
      .digest("hex");
  }

  /**
   * 从缓存获取音频
   */
  async findByKey(cacheKey: string): Promise<{ audioData: string; audioSize: number } | null> {
    const cached = await this.db.query.ttsCache.findFirst({
      where: eq(ttsCache.cacheKey, cacheKey),
      columns: {
        audioData: true,
        audioSize: true,
      },
    });

    if (cached) {
      this.logger.debug(`缓存命中: key=${cacheKey}`);
    }

    return cached || null;
  }

  /**
   * 保存音频到缓存
   */
  async saveCache(
    cacheKey: string,
    text: string,
    voiceName: string,
    audioData: string,
  ): Promise<void> {
    const audioSize = Buffer.from(audioData, "base64").length;

    await this.db.insert(ttsCache).values({
      cacheKey,
      text,
      voiceName,
      audioData,
      audioSize,
    });

    this.logger.debug(`缓存保存成功: key=${cacheKey}, size=${audioSize}字节`);
  }

  /**
   * 获取语音（带缓存）
   * 如果缓存存在则返回缓存，否则调用API并缓存
   */
  async getSpeech(text: string, voiceName: string): Promise<Buffer> {
    const cacheKey = this.generateCacheKey(text, voiceName);

    // 尝试从缓存获取
    const cached = await this.findByKey(cacheKey);
    if (cached) {
      return Buffer.from(cached.audioData, "base64");
    }

    // 缓存未命中，调用API
    this.logger.debug(`缓存未命中，调用有道API: text="${text}"`);
    const audioBase64 = await this.ttsService.synthesize(text, voiceName);

    // 保存到缓存
    await this.saveCache(cacheKey, text, voiceName, audioBase64);

    return Buffer.from(audioBase64, "base64");
  }

  /**
   * 获取缓存统计信息
   */
  async getCacheStats() {
    const allCache = await this.db.select().from(ttsCache);

    const totalFiles = allCache.length;
    const totalSize = allCache.reduce((sum, item) => sum + (item.audioSize || 0), 0);

    return {
      totalFiles,
      totalSizeBytes: totalSize,
      totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2),
    };
  }

  /**
   * 清除所有缓存
   */
  async clearCache(): Promise<number> {
    const result = await this.db.delete(ttsCache);
    this.logger.log(`清除了所有TTS缓存`);
    return result.length || 0;
  }
}
