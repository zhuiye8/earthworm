import { Injectable, Logger } from "@nestjs/common";
import { pinyin } from "pinyin-pro";
import * as superagent from "superagent";

@Injectable()
export class ToolService {
  private readonly logger = new Logger(ToolService.name);

  async dailySentence() {
    // refer to https://open.iciba.com/index.php?c=wiki
    const { text } = await superagent.get("https://open.iciba.com/dsapi/");
    const data = JSON.parse(text);
    const res = {
      zh: data.note,
      en: data.content,
    };
    return res;
  }

  /**
   * 将中文文本转换为拼音
   * @param text 中文文本
   * @returns 拼音文本，带声调符号（如：nǐ hǎo）
   */
  generatePinyin(text: string): string {
    try {
      this.logger.log(`Generating pinyin for text: ${text}`);

      const result = pinyin(text, {
        toneType: "symbol", // 使用声调符号：nǐ hǎo
        type: "string", // 返回字符串
      });

      this.logger.log(`Generated pinyin: ${result}`);
      return result;
    } catch (error) {
      this.logger.error(`Error generating pinyin: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 批量生成拼音
   * @param texts 中文文本数组
   * @returns 拼音数组
   */
  batchGeneratePinyin(texts: string[]): string[] {
    return texts.map((text) => this.generatePinyin(text));
  }
}
