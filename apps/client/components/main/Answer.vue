<template>
  <div class="text-center">
    <div class="ml-8 inline-flex flex-wrap items-center justify-center gap-1 text-5xl">
      <span
        v-for="(word, index) in words"
        :key="index"
        class="cursor-pointer p-1 hover:text-fuchsia-500"
        @click="handlePlayChineseCharacter(index)"
        >{{ word }}</span
      >
      <UIcon
        name="i-ph-speaker-simple-high"
        class="ml-1 inline-block h-7 w-7 cursor-pointer text-gray-500 hover:text-fuchsia-500"
        @click="handlePlayEnglishSound"
      ></UIcon>
    </div>
    <div class="my-6 text-xl text-gray-500">
      {{ courseStore.currentStatement?.soundmark }}
    </div>
    <div class="my-6 text-xl text-gray-500">
      {{ courseStore.currentStatement?.chinese }}
    </div>
    <div class="space-y-3">
      <div>
        <button
          class="btn btn-outline btn-sm"
          @click="showQuestion"
        >
          再来一次
        </button>
        <button
          class="btn btn-outline btn-sm ml-6"
          @click="goToNextQuestion"
        >
          下一题
        </button>
      </div>
      <div class="md:hidden">
        <MainMasteredBtn></MainMasteredBtn>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from "vue";

import { useCurrentStatementEnglishSound } from "~/composables/main/englishSound";
import { usePlayWordSound } from "~/composables/main/englishSound/audio";
import { useGameMode } from "~/composables/main/game";
import { useAutoPronunciation } from "~/composables/user/sound";
import { useCourseStore } from "~/store/course";
import { cancelShortcut, registerShortcut } from "~/utils/keyboardShortcuts";
import { useAnswer } from "./QuestionInput/useAnswer";

const courseStore = useCourseStore();
const { handlePlayWordSound } = usePlayWordSound();
const { handlePlayEnglishSound } = usePlayEnglishSound();
const { showQuestion } = useGameMode();
const { isAutoPlaySound } = useAutoPronunciation();
const { goToNextQuestion } = useAnswer();

// 中文拼音学习模式：显示拼音音节而不是英文单词
const words = computed(() => courseStore.currentStatement?.soundmark.split(" "));

// 中文字符数组（用于音频播放）
const chineseCharacters = computed(() => {
  const chinese = courseStore.currentStatement?.chinese || "";
  // 将中文字符串拆分成字符数组，过滤空格和标点
  return chinese.split("").filter(char => /[\u4e00-\u9fa5]/.test(char));
});

// 点击拼音音节时播放对应的汉字发音
function handlePlayChineseCharacter(index: number) {
  const char = chineseCharacters.value[index];
  if (char) {
    handlePlayWordSound(char);
  }
}

registerShortcutKeyForNextQuestion();

function usePlayEnglishSound() {
  const { playSound } = useCurrentStatementEnglishSound();

  onMounted(() => {
    if (isAutoPlaySound()) {
      playSound();
    }
  });

  function handlePlayEnglishSound() {
    playSound();
  }

  return {
    handlePlayEnglishSound,
  };
}

function registerShortcutKeyForNextQuestion() {
  function handleKeydown(e: KeyboardEvent) {
    e.preventDefault(); // 阻止到下一个页面的默认按键动作
    goToNextQuestion();
  }
  onMounted(() => {
    registerShortcut(" ", handleKeydown);
    registerShortcut("enter", handleKeydown);
  });

  onUnmounted(() => {
    cancelShortcut(" ", handleKeydown);
    cancelShortcut("enter", handleKeydown);
  });
}
</script>
