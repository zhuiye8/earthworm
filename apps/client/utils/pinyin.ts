/**
 * 拼音工具函数
 * 用于中文拼音学习平台的拼音处理
 */

/**
 * 去除拼音声调符号
 * @param pinyin - 带声调的拼音，如 "nǐ hǎo"
 * @returns 无声调的拼音，如 "ni hao"
 * @example
 * removeTones("nǐ hǎo") // "ni hao"
 * removeTones("wǒ ài nǐ") // "wo ai ni"
 */
export function removeTones(pinyin: string): string {
  return pinyin
    .toLowerCase()  // 先转小写
    .replace(/[āáǎà]/g, 'a')
    .replace(/[ēéěè]/g, 'e')
    .replace(/[īíǐì]/g, 'i')
    .replace(/[ōóǒò]/g, 'o')
    .replace(/[ūúǔù]/g, 'u')
    .replace(/[ǖǘǚǜü]/g, 'v') // ü 转为 v
    .trim();
}

/**
 * 标准化拼音字符串
 * 统一空格、去除多余空格
 * @param pinyin - 拼音字符串
 * @returns 标准化后的拼音
 */
export function normalizePinyin(pinyin: string): string {
  return pinyin
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' '); // 多个空格替换为单个空格
}

/**
 * 验证用户输入的拼音是否正确
 * 忽略声调，支持空格分隔
 * @param userInput - 用户输入的拼音
 * @param expected - 标准答案（可能带声调）
 * @returns 是否正确
 * @example
 * validatePinyin("ni hao", "nǐ hǎo") // true
 * validatePinyin("nihao", "nǐ hǎo") // false (需要空格)
 * validatePinyin("ni  hao", "nǐ hǎo") // true (多余空格会被标准化)
 */
export function validatePinyin(userInput: string, expected: string): boolean {
  const normalizedInput = removeTones(normalizePinyin(userInput));
  const normalizedExpected = removeTones(normalizePinyin(expected));
  return normalizedInput === normalizedExpected;
}

/**
 * 拼音转汉字（MVP简化版本）
 * 当用户输入的拼音正确时，直接返回预设的汉字答案
 *
 * @param userPinyin - 用户输入的拼音
 * @param expectedPinyin - 标准拼音
 * @param expectedHanzi - 标准汉字答案
 * @returns 如果拼音正确返回汉字，否则返回空字符串
 *
 * @example
 * pinyinToHanzi("ni hao", "nǐ hǎo", "你好") // "你好"
 * pinyinToHanzi("wo hao", "nǐ hǎo", "你好") // ""
 *
 * @note MVP版本：直接验证后填充预设答案
 * @todo 未来可以集成真正的拼音输入法引擎，提供候选词
 */
export function pinyinToHanzi(
  userPinyin: string,
  expectedPinyin: string,
  expectedHanzi: string,
): string {
  if (validatePinyin(userPinyin, expectedPinyin)) {
    return expectedHanzi;
  }
  return '';
}

/**
 * 检查字符是否为拼音字母或空格
 * @param char - 单个字符
 * @returns 是否为有效拼音字符
 */
export function isPinyinChar(char: string): boolean {
  return /[a-zA-Z\s]/.test(char);
}

/**
 * 将拼音字符串分割为音节数组
 * @param pinyin - 拼音字符串，如 "ni hao"
 * @returns 音节数组，如 ["ni", "hao"]
 */
export function splitPinyinSyllables(pinyin: string): string[] {
  return normalizePinyin(pinyin)
    .split(' ')
    .filter((syllable) => syllable.length > 0);
}

/**
 * 验证拼音格式是否合法
 * @param pinyin - 拼音字符串
 * @returns 是否为合法拼音
 */
export function isValidPinyinFormat(pinyin: string): boolean {
  // 基本验证：只包含字母和空格
  const basicCheck = /^[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü\s]+$/.test(pinyin);
  if (!basicCheck) return false;

  // 检查是否有音节（至少一个字母）
  const hasLetters = /[a-zA-Z]/.test(pinyin);
  return hasLetters;
}
