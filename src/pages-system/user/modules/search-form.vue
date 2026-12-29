<script setup lang="ts">
import type { UserPageReqVO } from '@/api/system/user'
import type { DeptSimpleRespVO } from '@/api/system/dept'
import { getSimpleDeptList } from '@/api/system/dept'
import { CommonStatusEnum } from '@/utils/constants'
import { formatDateRange } from '@/utils/date'

defineProps<{ counts: (number | undefined)[] }>()
const emit = defineEmits<{ search: [data: UserPageReqVO] }>()
const active = ref(0)
const states = [undefined, CommonStatusEnum.ENABLE, CommonStatusEnum.DISABLE]
const departments = ref<DeptSimpleRespVO[]>([])
const applied = ref<UserPageReqVO>({})
const dept = computed(() => departments.value.find(d => d.id === applied.value.deptId))
const selecting = ref(false)
const searching = ref(false)
const keyword = ref('')
const mobile = ref('')
type Range = [number | undefined, number | undefined]
const period = ref<Range>([undefined, undefined])
let savedRange: Range = [undefined, undefined]
function submit() {
  emit('search', { ...applied.value, status: states[active.value] })
}
function change(index: number) {
  active.value = index
  submit()
}
function open() {
  keyword.value = applied.value.keyword || ''
  mobile.value = applied.value.mobile || ''
  period.value = [...savedRange]
  searching.value = true
}
function apply() {
  searching.value = false
  savedRange = [...period.value]
  applied.value = { deptId: applied.value.deptId, keyword: keyword.value.trim() || undefined, mobile: mobile.value.trim() || undefined, createTime: formatDateRange(period.value) }
  submit()
}
function select(id?: number) {
  selecting.value = false
  applied.value.deptId = id
  submit()
}
function reset() {
  applied.value = {}
  savedRange = [undefined, undefined]
  active.value = 0
  submit()
}
onMounted(async () => {
  departments.value = await getSimpleDeptList()
})
defineExpose({ reset })
</script>

<template>
  <view>
    <view class="yx-tools">
      <yx-search trigger :placeholder="applied.keyword || applied.mobile || (applied.createTime ? '已筛选时间' : '搜索姓名、账号')" @open="open" />
    </view>
    <yx-filter-tabs :labels="['全部', '启用', '停用'].map((name, i) => counts[i] == null ? name : `${name} ${counts[i]}`)" :active="active" @select="change">
      <view class="yx-link max-w-230rpx px-24rpx" @click="selecting = true">
        <text class="yx-cut">{{ dept?.name || '全部部门' }}</text>
        <wd-icon name="arrow-down" size="26rpx" />
      </view>
    </yx-filter-tabs>
    <yx-sheet v-model="selecting" title="选择部门">
      <yx-row title="全部部门" @click="select()">
        <template #trailing>
          <wd-icon v-if="!dept" name="check" color="var(--yx-accent)" />
        </template>
      </yx-row>
      <yx-row v-for="item in departments" :key="item.id" :title="item.name" divider @click="select(item.id)">
        <template #trailing>
          <wd-icon v-if="item.id === dept?.id" name="check" color="var(--yx-accent)" />
        </template>
      </yx-row>
    </yx-sheet>
    <yx-sheet v-model="searching" title="搜索用户" action="搜索" @confirm="apply">
      <view class="yx-tools">
        <yx-search v-model="keyword" placeholder="输入姓名或账号" focus @confirm="apply" />
      </view>
      <wd-collapse>
        <wd-collapse-item title="更多筛选" name="more">
          <wd-input v-model="mobile" clearable placeholder="请输入手机号码" />
          <yx-search-date-range v-model="period" label="创建时间" />
        </wd-collapse-item>
      </wd-collapse>
      <view v-if="applied.keyword || applied.mobile || applied.createTime" class="yx-link justify-center" @click="searching = false; reset()">
        清除筛选
      </view>
    </yx-sheet>
  </view>
</template>
