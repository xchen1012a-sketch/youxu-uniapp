<script setup lang="ts">
import UserFields from './user-fields.vue'

defineProps<{ id?: string }>()
const fields = ref<InstanceType<typeof UserFields>>()
const visible = ref(false)
function open() {
  visible.value = true
}
defineExpose({ open })
</script>

<template>
  <yx-sheet v-model="visible" :title="id ? '编辑资料' : '新增用户'" :action="id ? '保存' : '新增用户'" :loading="fields?.formLoading" :dirty="fields?.dirty" :disabled="fields?.loadState !== 'ready'" @confirm="fields?.submit()">
    <UserFields v-if="visible" :id="id" ref="fields" @close="visible = false" />
  </yx-sheet>
</template>
