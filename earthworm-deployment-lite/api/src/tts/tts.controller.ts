import { Controller, Get, Query, Res, HttpStatus, Logger, Delete } from "@nestjs/common";
import { Response } from "express";

import { UncheckAuth } from "../guards/auth.guard";
import { TtsCacheService } from "./tts-cache.service";
import { SynthesizeTtsDto } from "./dto/synthesize.dto";

@Controller("tts")
export class TtsController {
  private readonly logger = new Logger(TtsController.name);

  constructor(private ttsCacheService: TtsCacheService) {}

  /**
   * 合成语音API
   * GET /api/tts/synthesize?text=你好&voiceName=xiaoyan
   */
  @Get("synthesize")
  @UncheckAuth()
  async synthesize(@Query() dto: SynthesizeTtsDto, @Res() res: Response) {
    try {
      const { text, voiceName } = dto;

      // 获取音频（带缓存）
      const audioBuffer = await this.ttsCacheService.getSpeech(text, voiceName);

      // 返回音频文件
      res.set({
        "Content-Type": "audio/mpeg",
        "Content-Length": audioBuffer.length,
        "Cache-Control": "public, max-age=31536000", // 缓存1年
      });

      res.send(audioBuffer);
    } catch (error) {
      this.logger.error(`TTS合成失败: ${error.message}`, error.stack);

      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: "TTS合成失败",
        error: error.message,
      });
    }
  }

  /**
   * 获取缓存统计信息
   * GET /api/tts/cache/stats
   */
  @Get("cache/stats")
  @UncheckAuth()
  async getCacheStats() {
    return await this.ttsCacheService.getCacheStats();
  }

  /**
   * 清除所有缓存
   * DELETE /api/tts/cache/clear
   */
  @Delete("cache/clear")
  @UncheckAuth()
  async clearCache() {
    const count = await this.ttsCacheService.clearCache();
    return {
      message: `已清除 ${count} 条缓存`,
      count,
    };
  }
}
