export function createStatement(courseId: string) {
  return {
    order: 1,
    chinese: "你好",
    english: "hi",
    soundmark: "nǐ hǎo",
    courseId,
  };
}

export function createMultipleStatement(courseId: string) {
  return [
    {
      order: 1,
      chinese: "我",
      english: "I",
      soundmark: "wǒ",
      courseId,
    },
    {
      order: 2,
      chinese: "喜欢",
      english: "like",
      soundmark: "xǐ huān",
      courseId,
    },
  ];
}
