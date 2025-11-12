<template>
  <div class="animate-fade-in mx-auto max-w-3xl">
    <!-- 页头 -->
    <div class="mb-8">
      <UButton
        icon="i-heroicons-arrow-left"
        variant="ghost"
        class="mb-6 transition-transform hover:-translate-x-1"
        @click="navigateTo('/editor/course-packs')"
      >
        返回列表
      </UButton>
      <div class="flex items-start gap-4">
        <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-xl">
          <UIcon name="i-heroicons-sparkles" class="h-8 w-8" />
        </div>
        <div>
          <h2 class="text-3xl font-bold text-gray-900 dark:text-gray-100">创建新课程包</h2>
          <p class="mt-2 text-gray-600 dark:text-gray-400">填写基本信息创建您的课程包</p>
        </div>
      </div>
    </div>

    <!-- 表单 -->
    <UCard class="shadow-xl">
      <form @submit.prevent="handleSubmit" class="space-y-8">
        <!-- 标题 -->
        <UFormGroup label="课程包标题" required>
          <UInput
            v-model="formData.title"
            placeholder="例如：零基础学中文"
            size="xl"
            :error="!!errors.title"
            class="transition-shadow focus-within:shadow-lg"
          />
          <template v-if="errors.title" #error>
            <span class="text-sm text-red-500">{{ errors.title }}</span>
          </template>
        </UFormGroup>

        <!-- 描述 -->
        <UFormGroup label="描述" help="简要描述这个课程包的内容和特色">
          <UTextarea
            v-model="formData.description"
            placeholder="例如：适合初学者的中文基础课程，包含日常对话和基本语法..."
            :rows="5"
            class="transition-shadow focus-within:shadow-lg"
          />
        </UFormGroup>

        <!-- 封面URL -->
        <UFormGroup label="封面图片URL" help="可选，建议尺寸：800x450px">
          <UInput
            v-model="formData.cover"
            placeholder="https://example.com/cover.jpg"
            size="lg"
            class="transition-shadow focus-within:shadow-lg"
          />
          <!-- 封面预览 -->
          <div v-if="formData.cover" class="mt-3">
            <p class="mb-2 text-sm text-gray-600 dark:text-gray-400">预览：</p>
            <div class="overflow-hidden rounded-xl border-2 border-gray-200 dark:border-gray-700">
              <img
                :src="formData.cover"
                alt="封面预览"
                class="h-48 w-full object-cover"
                @error="formData.cover = ''"
              />
            </div>
          </div>
        </UFormGroup>

        <!-- 设置分组 -->
        <div class="space-y-6 rounded-xl bg-gray-50 p-6 dark:bg-gray-800/50">
          <h3 class="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
            <UIcon name="i-heroicons-cog-6-tooth" class="h-5 w-5" />
            课程包设置
          </h3>

          <!-- 共享级别 -->
          <UFormGroup label="共享级别" help="控制谁可以看到这个课程包">
            <USelect
              v-model="formData.shareLevel"
              :options="shareLevelOptions"
              size="lg"
              class="transition-shadow focus-within:shadow-lg"
            />
          </UFormGroup>

          <!-- 是否免费 -->
          <UFormGroup label="访问权限">
            <div class="flex items-center gap-3 rounded-lg bg-white p-4 dark:bg-gray-900">
              <UCheckbox
                v-model="formData.isFree"
                label="所有用户均可免费访问"
              />
              <UBadge v-if="formData.isFree" color="green" variant="subtle">
                免费
              </UBadge>
              <UBadge v-else color="orange" variant="subtle">
                付费
              </UBadge>
            </div>
          </UFormGroup>
        </div>

        <!-- 提交按钮 -->
        <div class="flex justify-end gap-3 pt-4">
          <UButton
            type="button"
            color="gray"
            variant="ghost"
            size="lg"
            @click="navigateTo('/editor/course-packs')"
          >
            取消
          </UButton>
          <UButton
            type="submit"
            :loading="isSubmitting"
            size="lg"
            class="shadow-lg transition-transform hover:scale-105"
          >
            <template v-if="!isSubmitting">
              <UIcon name="i-heroicons-plus" class="mr-2 h-5 w-5" />
              创建课程包
            </template>
            <template v-else>
              创建中...
            </template>
          </UButton>
        </div>
      </form>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import { navigateTo } from "#app";
import { toast } from "vue-sonner";

import { useCourseEditorStore } from "~/store/courseEditor";

const courseEditorStore = useCourseEditorStore();

const formData = reactive({
  title: "",
  description: "",
  cover: "",
  shareLevel: "private",
  isFree: true,
});

const errors = reactive({
  title: "",
});

const isSubmitting = ref(false);

const shareLevelOptions = [
  { label: "私有（仅自己可见）", value: "private" },
  { label: "公开（所有人可见）", value: "public" },
  { label: "创始会员专享", value: "founder_only" },
];

// 表单验证
function validateForm(): boolean {
  errors.title = "";

  if (!formData.title.trim()) {
    errors.title = "标题不能为空";
    return false;
  }

  if (formData.title.length < 2) {
    errors.title = "标题至少需要2个字符";
    return false;
  }

  return true;
}

// 提交表单
async function handleSubmit() {
  if (!validateForm()) {
    return;
  }

  isSubmitting.value = true;
  try {
    const result = await courseEditorStore.createCoursePack({
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      cover: formData.cover.trim() || undefined,
      shareLevel: formData.shareLevel,
      isFree: formData.isFree,
    });

    toast.success("课程包创建成功！");

    // 跳转到编辑页面
    navigateTo(`/editor/course-packs/${result.id}`);
  } catch (error: any) {
    toast.error(error.message || "创建失败");
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<script lang="ts">
export default {
  layout: "editor",
  middleware: ["editor-auth"],
};
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.5s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
