import { ref } from "vue";

/**
 * 发音 API 接口
 *
 * 英文发音（有道免费API）：
 * - 美式发音：https://dict.youdao.com/dictvoice?type=2&audio=word
 * - 英式发音：https://dict.youdao.com/dictvoice?type=1&audio=word
 *
 * 中文发音（有道TTS API，通过NestJS后端代理）：
 * - TTS服务：http://localhost:3001/tts/synthesize
 */

export enum PronunciationType {
  American = "American",
  British = "British",
}

export const pronunciationLabels: { [key in PronunciationType]: string } = {
  [PronunciationType.American]: "美音",
  [PronunciationType.British]: "英音",
};

/**
 * 检测文本是否包含中文字符
 */
export function isChinese(text: string): boolean {
  if (!text) return false;
  return /[\u4e00-\u9fa5]/.test(text);
}

const PRONUNCIATION_TYPE = "pronunciationType";
const pronunciation = ref<PronunciationType>(PronunciationType.American); // 默认美音

// 获取API base URL（支持在任何上下文中调用）
function getApiBaseUrl(): string {
  // 优先使用window上的配置（由Nuxt注入）
  if (typeof window !== "undefined" && (window as any).__NUXT__?.config?.public?.apiBase) {
    return (window as any).__NUXT__.config.public.apiBase;
  }
  // 回退到默认值
  return "http://localhost:3001";
}

export function usePronunciation() {
  const baseURL = getApiBaseUrl();

  loadCache();

  function loadCache() {
    const type = getStore() || pronunciation.value;
    setStore(type);
  }

  function setStore(value: PronunciationType) {
    pronunciation.value = value;
    localStorage.setItem(PRONUNCIATION_TYPE, value);
  }

  function getStore(): PronunciationType {
    return localStorage.getItem(PRONUNCIATION_TYPE) as PronunciationType;
  }

  function getPronunciationType(): number {
    return pronunciation.value === PronunciationType.American ? 2 : 1;
  }

  function getPronunciationOptions() {
    return Object.entries(pronunciationLabels).map(([key, value]) => {
      return {
        label: value,
        value: key,
      };
    });
  }

  /**
   * 获取中文TTS音频URL
   * @param text 中文文本
   * @returns TTS服务URL（NestJS后端）
   */
  function getChineseTTSUrl(text: string): string {
    // 将文本编码为URL参数
    const params = new URLSearchParams({
      text: text,
      voiceName: "youxiaoqin", // 有道TTS中文女声（晓琴）
    });
    return `${baseURL}/tts/synthesize?${params.toString()}`;
  }

  /**
   * 获取发音URL（自动识别中英文）
   * @param text 文本内容
   * @returns 发音URL
   */
  function getPronunciationUrl(text: string | undefined): string {
    if (!text) return "";

    // 检测是否为中文
    if (isChinese(text)) {
      return getChineseTTSUrl(text);
    }

    // 英文使用有道API
    return `https://dict.youdao.com/dictvoice?type=${getPronunciationType()}&audio=${text}`;
  }

  // 切换发音
  function togglePronunciation(type: PronunciationType) {
    if (type !== pronunciation.value) setStore(type);
  }

  return {
    pronunciation,
    getPronunciationOptions,
    getPronunciationUrl,
    getChineseTTSUrl,
    togglePronunciation,
  };
}
