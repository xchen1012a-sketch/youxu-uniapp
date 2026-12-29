<script setup lang="ts">
import { navigateBackPlus } from '@/utils'
import UserFields from '../modules/user-fields.vue'

defineProps<{ id?: string, deptId?: string }>()
definePage({ style: { navigationStyle: 'custom' } })
const fields = ref<InstanceType<typeof UserFields>>()
</script>

<template>
  <yx-form-page
    :title="id ? '编辑资料' : '新增用户'" :dirty="fields?.dirty" :busy="fields?.formLoading" :disabled="fields?.loadState !== 'ready'"
    @back="navigateBackPlus('/pages-system/user/index')" @submit="fields?.submit()"
  >
    <UserFields :id="id" ref="fields" :dept-id="deptId" @close="navigateBackPlus('/pages-system/user/index')" />
  </yx-form-page>
</template>
