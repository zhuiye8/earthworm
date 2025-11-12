<template>
  <div>
    <!-- 空状态 -->
    <div v-if="statements.length === 0" class="py-8 text-center text-sm text-gray-500">
      还没有语句，点击上方"添加语句"或"批量导入"按钮添加
    </div>

    <!-- 语句表格 -->
    <UTable
      v-else
      :rows="statements"
      :columns="columns"
    >
      <template #order-data="{ row, index }">
        <span class="text-gray-500">#{{ index + 1 }}</span>
      </template>

      <template #actions-data="{ row }">
        <div class="flex gap-1">
          <UButton
            icon="i-heroicons-pencil"
            size="xs"
            variant="ghost"
            @click="editStatement(row)"
          />
          <UButton
            icon="i-heroicons-trash"
            size="xs"
            color="red"
            variant="ghost"
            @click="deleteStatement(row)"
          />
        </div>
      </template>
    </UTable>

    <!-- 编辑语句Modal -->
    <UModal v-model="showEditModal">
      <UCard>
        <template #header>
          <h3 class="text-lg font-semibold">编辑语句</h3>
        </template>

        <form @submit.prevent="handleSaveEdit" class="space-y-4">
          <UFormGroup label="中文" required>
            <UInput v-model="editForm.chinese" />
          </UFormGroup>
          <UFormGroup label="英文" required>
            <UInput v-model="editForm.english" />
          </UFormGroup>
          <UFormGroup label="拼音" required>
            <div class="flex gap-2">
              <UInput v-model="editForm.soundmark" class="flex-1" />
              <UButton
                type="button"
                icon="i-heroicons-sparkles"
                variant="outline"
                @click="generatePinyinForEdit"
              >
                生成
              </UButton>
            </div>
          </UFormGroup>

          <div class="flex justify-end gap-2">
            <UButton type="button" color="gray" variant="ghost" @click="showEditModal = false">
              取消
            </UButton>
            <UButton type="submit" :loading="isSaving">
              保存
            </UButton>
          </div>
        </form>
      </UCard>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import { toast } from "vue-sonner";

import type { Statement } from "~/api/course-editor";
import * as courseEditorApi from "~/api/course-editor";
import * as toolsApi from "~/api/tools";
import { useCourseEditorStore } from "~/store/courseEditor";

const props = defineProps<{
  statements: Statement[];
  courseId: string;
  coursePackId: string;
}>();

const courseEditorStore = useCourseEditorStore();

const columns = [
  { key: "order", label: "#" },
  { key: "chinese", label: "中文" },
  { key: "english", label: "英文" },
  { key: "soundmark", label: "拼音" },
  { key: "actions", label: "操作" },
];

const showEditModal = ref(false);
const isSaving = ref(false);
const editingStatement = ref<Statement | null>(null);
const editForm = reactive({
  chinese: "",
  english: "",
  soundmark: "",
});

function editStatement(statement: Statement) {
  editingStatement.value = statement;
  editForm.chinese = statement.chinese;
  editForm.english = statement.english;
  editForm.soundmark = statement.soundmark;
  showEditModal.value = true;
}

async function handleSaveEdit() {
  if (!editingStatement.value) return;

  if (!editForm.chinese.trim() || !editForm.english.trim() || !editForm.soundmark.trim()) {
    toast.error("请填写完整信息");
    return;
  }

  isSaving.value = true;
  try {
    await courseEditorApi.updateStatement(
      props.coursePackId,
      props.courseId,
      editingStatement.value.id,
      {
        chinese: editForm.chinese.trim(),
        english: editForm.english.trim(),
        soundmark: editForm.soundmark.trim(),
      },
    );

    toast.success("保存成功");
    showEditModal.value = false;

    // 刷新数据
    await courseEditorStore.loadCoursePackDetail(props.coursePackId);
  } catch (error: any) {
    toast.error(error.message || "保存失败");
  } finally {
    isSaving.value = false;
  }
}

async function deleteStatement(statement: Statement) {
  if (!confirm(`确定要删除这条语句吗？\n${statement.chinese}`)) {
    return;
  }

  try {
    await courseEditorApi.deleteStatement(props.coursePackId, props.courseId, statement.id);
    toast.success("删除成功");

    // 刷新数据
    await courseEditorStore.loadCoursePackDetail(props.coursePackId);
  } catch (error: any) {
    toast.error(error.message || "删除失败");
  }
}

async function generatePinyinForEdit() {
  if (!editForm.chinese.trim()) {
    toast.error("请先输入中文");
    return;
  }

  try {
    const pinyin = await toolsApi.generatePinyin(editForm.chinese.trim());
    editForm.soundmark = pinyin;
    toast.success("拼音生成成功");
  } catch (error: any) {
    toast.error(error.message || "拼音生成失败");
  }
}
</script>
