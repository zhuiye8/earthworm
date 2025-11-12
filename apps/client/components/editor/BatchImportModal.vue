<template>
  <UModal :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <UCard>
      <template #header>
        <h3 class="text-lg font-semibold">批量导入语句</h3>
      </template>

      <div class="space-y-4">
        <div>
          <p class="mb-2 text-sm text-gray-600">
            将JSON格式的语句数据粘贴到下方文本框中：
          </p>
          <UTextarea
            v-model="jsonInput"
            placeholder='[{"chinese":"你好","english":"Hello","soundmark":"nǐ hǎo"}]'
            :rows="12"
            class="font-mono text-sm"
          />
        </div>

        <!-- 验证结果 -->
        <div v-if="validationMessage" :class="validationMessageClass">
          {{ validationMessage }}
        </div>

        <!-- 示例 -->
        <details class="text-sm">
          <summary class="cursor-pointer font-medium text-gray-700">查看JSON格式示例</summary>
          <pre class="mt-2 rounded bg-gray-100 p-3 text-xs dark:bg-gray-800">{{
            exampleJson
          }}</pre>
        </details>
      </div>

      <template #footer>
        <div class="flex justify-between">
          <UButton
            type="button"
            variant="outline"
            @click="validateJson"
          >
            验证格式
          </UButton>
          <div class="flex gap-2">
            <UButton
              type="button"
              color="gray"
              variant="ghost"
              @click="$emit('update:modelValue', false)"
            >
              取消
            </UButton>
            <UButton
              type="button"
              :loading="isImporting"
              @click="handleImport"
            >
              导入 ({{ validStatements.length }})
            </UButton>
          </div>
        </div>
      </template>
    </UCard>
  </UModal>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { toast } from "vue-sonner";

import { useCourseEditorStore } from "~/store/courseEditor";

const props = defineProps<{
  modelValue: boolean;
  courseId: string;
  coursePackId: string;
}>();

defineEmits<{
  "update:modelValue": [value: boolean];
}>();

const courseEditorStore = useCourseEditorStore();
const jsonInput = ref("");
const validationMessage = ref("");
const validStatements = ref<any[]>([]);
const isImporting = ref(false);

const exampleJson = `[
  {
    "chinese": "你好",
    "english": "Hello",
    "soundmark": "nǐ hǎo"
  },
  {
    "chinese": "谢谢",
    "english": "Thank you",
    "soundmark": "xiè xiè"
  }
]`;

const validationMessageClass = computed(() => {
  if (!validationMessage.value) return "";
  return validationMessage.value.startsWith("✓")
    ? "text-sm text-green-600"
    : "text-sm text-red-600";
});

function validateJson() {
  validationMessage.value = "";
  validStatements.value = [];

  if (!jsonInput.value.trim()) {
    validationMessage.value = "❌ 请输入JSON数据";
    return false;
  }

  try {
    const data = JSON.parse(jsonInput.value);

    if (!Array.isArray(data)) {
      validationMessage.value = "❌ JSON数据必须是数组格式";
      return false;
    }

    if (data.length === 0) {
      validationMessage.value = "❌ 数组不能为空";
      return false;
    }

    // 验证每个语句的格式
    for (let i = 0; i < data.length; i++) {
      const item = data[i];
      if (!item.chinese || !item.english || !item.soundmark) {
        validationMessage.value = `❌ 第${i + 1}项缺少必填字段（chinese, english, soundmark）`;
        return false;
      }
    }

    validStatements.value = data;
    validationMessage.value = `✓ 格式正确，共${data.length}条语句`;
    return true;
  } catch (error: any) {
    validationMessage.value = `❌ JSON格式错误: ${error.message}`;
    return false;
  }
}

async function handleImport() {
  if (!validateJson()) {
    return;
  }

  isImporting.value = true;
  try {
    await courseEditorStore.batchImportStatements(
      props.coursePackId,
      props.courseId,
      validStatements.value,
    );

    toast.success(`成功导入${validStatements.value.length}条语句`);

    // 关闭弹窗并重置
    props.modelValue && (jsonInput.value = "");
    validationMessage.value = "";
    validStatements.value = [];
  } catch (error: any) {
    toast.error(error.message || "导入失败");
  } finally {
    isImporting.value = false;
  }
}
</script>
