import { getHttp } from "~/api/http";

export interface GeneratePinyinRequest {
  text: string;
}

export interface GeneratePinyinResponse {
  pinyin: string;
}

export interface BatchGeneratePinyinRequest {
  texts: string[];
}

export interface BatchGeneratePinyinResponse {
  results: string[];
}

/**
 * 生成拼音
 * @param text 中文文本
 * @returns 拼音文本
 */
export async function generatePinyin(text: string): Promise<string> {
  const http = getHttp();
  const response = await http<GeneratePinyinResponse>("/tool/pinyin/generate", {
    method: "POST",
    body: { text },
  });
  return response.pinyin;
}

/**
 * 批量生成拼音
 * @param texts 中文文本数组
 * @returns 拼音数组
 */
export async function batchGeneratePinyin(texts: string[]): Promise<string[]> {
  const http = getHttp();
  const response = await http<BatchGeneratePinyinResponse>("/tool/pinyin/batch", {
    method: "POST",
    body: { texts },
  });
  return response.results;
}
