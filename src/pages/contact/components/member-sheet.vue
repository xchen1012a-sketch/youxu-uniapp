<script setup lang="ts">
import type { DeptSimpleRespVO } from '@/api/system/dept'
import type { UserSimpleRespVO } from '@/api/system/user'
import { useAccess } from '@/hooks/useAccess'
import { departmentMembers } from '@/utils/mobile-view'
import Breadcrumb from './breadcrumb.vue'

const props = defineProps<{ people: UserSimpleRespVO[], departments: DeptSimpleRespVO[] }>()
const { hasAccessByCodes } = useAccess()
const visible = ref(false)
const keyword = ref('')
const deptId = ref(0)
const title = computed(() => props.departments.find(item => item.id === deptId.value)?.name || '全部成员')
const children = computed(() => deptId.value ? props.departments.filter(d => d.parentId === deptId.value && d.id !== deptId.value) : [])
const matches = computed(() => departmentMembers(props.people, props.departments, deptId.value, keyword.value))
const focus = ref(false)
function open(id = 0, search = false) {
  focus.value = search
  keyword.value = ''
  deptId.value = id
  visible.value = true
}
function close() {
  visible.value = false
}
function show(id: number) {
  close()
  uni.navigateTo({ url: `/pages/contact/detail?id=${id}` })
}
function create() {
  close()
  uni.navigateTo({ url: `/pages-system/user/form/index${deptId.value ? `?deptId=${deptId.value}` : ''}` })
}
defineExpose({ open, close })
</script>

<template>
  <yx-sheet v-model="visible" :title="title">
    <slot name="tools" :dept-id="deptId" />
    <view class="yx-tools">
      <yx-search v-model="keyword" :focus="focus" placeholder="搜索姓名、部门或岗位" />
    </view>
    <view v-show="deptId && !keyword">
      <Breadcrumb v-model="deptId" :departments="departments" />
    </view>
    <template v-if="!keyword">
      <yx-row v-for="dept in children" :key="dept.id" :title="dept.name" link @click="deptId = dept.id">
        <template #leading>
          <yx-icon-tile name="organization" color="#119b88" />
        </template>
      </yx-row>
    </template>
    <yx-row v-for="(item, i) in matches" :key="item.id" :title="item.nickname" :note="[item.deptName, ...(item.postNames || [])].filter(Boolean).join(' · ')" link :divider="i > 0" @click="show(item.id)">
      <template #leading>
        <yx-avatar :name="item.nickname" :src="item.avatar" />
      </template>
    </yx-row>
    <yx-state v-if="!matches.length && (keyword || !children.length)" compact :title="keyword ? '没有匹配的成员' : '此处暂无成员'" :action="!keyword && hasAccessByCodes(['system:user:create']) ? '＋ 新增用户' : ''" @action="create" />
  </yx-sheet>
</template>
