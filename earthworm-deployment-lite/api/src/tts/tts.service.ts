import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createHash } from "crypto";

@Injectable()
export class TtsService {
  private readonly logger = new Logger(TtsService.name);
  private readonly APP_ID: string;
  private readonly APP_SECRET: string;
  private readonly YOUDAO_TTS_URL = "https://openapi.youdao.com/ttsapi";

  constructor(private configService: ConfigService) {
    this.APP_ID = this.configService.get<string>("YOUDAO_APP_ID");
    this.APP_SECRET = this.configService.get<string>("YOUDAO_APP_SECRET");

    if (!this.APP_ID || !this.APP_SECRET) {
      this.logger.warn("有道TTS凭证未配置，TTS功能将不可用");
    }
  }

  /**
   * 生成有道API签名
   * 签名算法: SHA256(appKey + input + salt + curtime + appSecret)
   */
  private generateSign(text: string, salt: string, curtime: string): string {
    // input计算规则：当文本长度<=20时使用全文，否则使用前10字符+文本长度+后10字符
    let input: string;
    if (text.length <= 20) {
      input = text;
    } else {
      input = text.substring(0, 10) + text.length + text.substring(text.length - 10);
    }

    const signStr = this.APP_ID + input + salt + curtime + this.APP_SECRET;
    return createHash("sha256").update(signStr).digest("hex");
  }

  /**
   * 调用有道TTS API合成语音
   * @param text 要合成的文本
   * @param voiceName 语音名称（youxiaoqin/youxiaoxun等）
   * @returns 音频二进制数据（Base64编码）
   */
  async synthesize(text: string, voiceName: string): Promise<string> {
    const salt = Math.random().toString(36).substring(2);
    const curtime = Math.floor(Date.now() / 1000).toString();
    const sign = this.generateSign(text, salt, curtime);

    // 构建form-encoded请求体
    const params = new URLSearchParams({
      q: text,
      voiceName: voiceName,
      format: "mp3",
      appKey: this.APP_ID,
      salt: salt,
      sign: sign,
      signType: "v3",
      curtime: curtime,
    });

    try {
      this.logger.debug(`调用有道TTS API: text="${text}", voiceName="${voiceName}"`);

      const response = await fetch(this.YOUDAO_TTS_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
      });

      if (!response.ok) {
        throw new Error(`有道TTS API返回错误: ${response.status} ${response.statusText}`);
      }

      // 检查响应是否为音频
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("audio")) {
        const errorText = await response.text();
        throw new Error(`有道TTS API返回非音频数据: ${errorText}`);
      }

      // 获取音频二进制数据
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      // 转换为Base64
      const base64Audio = buffer.toString("base64");

      this.logger.debug(`TTS合成成功: 音频大小=${buffer.length}字节`);

      return base64Audio;
    } catch (error) {
      this.logger.error(`有道TTS API调用失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 检查是否为中文文本
   */
  isChinese(text: string): boolean {
    return /[\u4e00-\u9fa5]/.test(text);
  }
}
