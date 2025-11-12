import { describe, expect, it } from 'vitest';
import {
  isValidPinyinFormat,
  isPinyinChar,
  normalizePinyin,
  pinyinToHanzi,
  removeTones,
  splitPinyinSyllables,
  validatePinyin,
} from '../pinyin';

describe('拼音工具函数测试', () => {
  describe('removeTones', () => {
    it('应该正确去除所有声调符号', () => {
      expect(removeTones('nǐ hǎo')).toBe('ni hao');
      expect(removeTones('wǒ ài nǐ')).toBe('wo ai ni');
      expect(removeTones('xué xí')).toBe('xue xi');
      expect(removeTones('lǚ xíng')).toBe('lv xing');
    });

    it('应该处理没有声调的拼音', () => {
      expect(removeTones('ni hao')).toBe('ni hao');
      expect(removeTones('hello')).toBe('hello');
    });

    it('应该转换为小写', () => {
      expect(removeTones('NǏ HǍO')).toBe('ni hao');
      expect(removeTones('Nǐ Hǎo')).toBe('ni hao');
    });

    it('应该去除前后空格', () => {
      expect(removeTones('  nǐ hǎo  ')).toBe('ni hao');
    });

    it('应该处理ü', () => {
      expect(removeTones('lü')).toBe('lv');
      expect(removeTones('nǚ')).toBe('nv');
    });
  });

  describe('normalizePinyin', () => {
    it('应该统一多个空格为单个空格', () => {
      expect(normalizePinyin('ni   hao')).toBe('ni hao');
      expect(normalizePinyin('wo  ai  ni')).toBe('wo ai ni');
    });

    it('应该去除前后空格', () => {
      expect(normalizePinyin('  ni hao  ')).toBe('ni hao');
    });

    it('应该转换为小写', () => {
      expect(normalizePinyin('NI HAO')).toBe('ni hao');
    });
  });

  describe('validatePinyin', () => {
    it('应该验证完全匹配的拼音（忽略声调）', () => {
      expect(validatePinyin('ni hao', 'nǐ hǎo')).toBe(true);
      expect(validatePinyin('wo ai ni', 'wǒ ài nǐ')).toBe(true);
    });

    it('应该忽略大小写差异', () => {
      expect(validatePinyin('NI HAO', 'nǐ hǎo')).toBe(true);
      expect(validatePinyin('Ni Hao', 'nǐ hǎo')).toBe(true);
    });

    it('应该忽略多余空格', () => {
      expect(validatePinyin('ni  hao', 'nǐ hǎo')).toBe(true);
      expect(validatePinyin('  ni hao  ', 'nǐ hǎo')).toBe(true);
    });

    it('应该拒绝错误的拼音', () => {
      expect(validatePinyin('ni hoa', 'nǐ hǎo')).toBe(false);
      expect(validatePinyin('wo hao', 'nǐ hǎo')).toBe(false);
    });

    it('应该拒绝连写拼音（无空格）', () => {
      expect(validatePinyin('nihao', 'nǐ hǎo')).toBe(false);
    });

    it('应该处理单个音节', () => {
      expect(validatePinyin('ni', 'nǐ')).toBe(true);
      expect(validatePinyin('hao', 'hǎo')).toBe(true);
    });
  });

  describe('pinyinToHanzi', () => {
    it('拼音正确时应该返回汉字', () => {
      expect(pinyinToHanzi('ni hao', 'nǐ hǎo', '你好')).toBe('你好');
      expect(pinyinToHanzi('wo ai ni', 'wǒ ài nǐ', '我爱你')).toBe('我爱你');
    });

    it('拼音错误时应该返回空字符串', () => {
      expect(pinyinToHanzi('ni hoa', 'nǐ hǎo', '你好')).toBe('');
      expect(pinyinToHanzi('wo hao', 'nǐ hǎo', '你好')).toBe('');
    });

    it('应该忽略声调差异', () => {
      expect(pinyinToHanzi('ni hao', 'nǐ hǎo', '你好')).toBe('你好');
      expect(pinyinToHanzi('ní háo', 'nǐ hǎo', '你好')).toBe('你好');
    });
  });

  describe('isPinyinChar', () => {
    it('应该识别拼音字母', () => {
      expect(isPinyinChar('a')).toBe(true);
      expect(isPinyinChar('n')).toBe(true);
      expect(isPinyinChar('Z')).toBe(true);
    });

    it('应该识别空格', () => {
      expect(isPinyinChar(' ')).toBe(true);
    });

    it('应该拒绝非拼音字符', () => {
      expect(isPinyinChar('你')).toBe(false);
      expect(isPinyinChar('1')).toBe(false);
      expect(isPinyinChar('.')).toBe(false);
    });
  });

  describe('splitPinyinSyllables', () => {
    it('应该按空格分割音节', () => {
      expect(splitPinyinSyllables('ni hao')).toEqual(['ni', 'hao']);
      expect(splitPinyinSyllables('wo ai ni')).toEqual(['wo', 'ai', 'ni']);
    });

    it('应该处理多余空格', () => {
      expect(splitPinyinSyllables('ni  hao')).toEqual(['ni', 'hao']);
      expect(splitPinyinSyllables('  ni hao  ')).toEqual(['ni', 'hao']);
    });

    it('应该处理单个音节', () => {
      expect(splitPinyinSyllables('ni')).toEqual(['ni']);
    });

    it('应该过滤空音节', () => {
      expect(splitPinyinSyllables('   ')).toEqual([]);
    });
  });

  describe('isValidPinyinFormat', () => {
    it('应该验证有效的拼音格式', () => {
      expect(isValidPinyinFormat('ni hao')).toBe(true);
      expect(isValidPinyinFormat('nǐ hǎo')).toBe(true);
      expect(isValidPinyinFormat('wo ai ni')).toBe(true);
    });

    it('应该拒绝包含汉字的字符串', () => {
      expect(isValidPinyinFormat('你好')).toBe(false);
      expect(isValidPinyinFormat('ni 好')).toBe(false);
    });

    it('应该拒绝包含数字的字符串', () => {
      expect(isValidPinyinFormat('ni3 hao3')).toBe(false);
    });

    it('应该拒绝空字符串', () => {
      expect(isValidPinyinFormat('')).toBe(false);
      expect(isValidPinyinFormat('   ')).toBe(false);
    });

    it('应该拒绝只有空格的字符串', () => {
      expect(isValidPinyinFormat('   ')).toBe(false);
    });
  });
});
