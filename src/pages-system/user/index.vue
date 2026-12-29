<script setup lang="ts">
import type { UserPageReqVO, UserRespVO } from '@/api/system/user'
import { getSimplePostList } from '@/api/system/post'
import { getUserPage } from '@/api/system/user'
import { useAccess } from '@/hooks/useAccess'
import { CommonStatusEnum } from '@/utils/constants'
import { latestRequest } from '@/utils/latest-request'
import EditorSheet from './modules/editor-sheet.vue'
import SearchForm from './modules/search-form.vue'

definePage({ style: { navigationStyle: 'custom' } })

const { hasAccessByCodes } = useAccess()
const canAdd = computed(() => hasAccessByCodes(['system:user:create']))
const editor = ref<InstanceType<typeof EditorSheet>>()
const searchBar = ref<InstanceType<typeof SearchForm>>()
const filters = ref<UserPageReqVO>({})
const filtered = computed(() => Object.values(filters.value).some(value => value != null && value !== ''))
const counts = ref<number[]>([])
const posts = ref(new Map<number, string>())
const list = ref<UserRespVO[]>([])
const total = ref(0)
const page = ref(1)
const pages = computed(() => total.value <= 8 ? 1 : Math.ceil(total.value / 7))
const loading = ref(true)
const failed = ref(false)
const task = latestRequest<Awaited<ReturnType<typeof getUserPage>>>((result) => {
  loading.value = false
  total.value = result.total
  if (page.value > pages.value) {
    load(pages.value)
    return
  }
  list.value = result.list.slice(0, pages.value > 1 ? 7 : 8)
}, () => {
  loading.value = false
  failed.value = true
})
const totals = latestRequest<number[]>((data) => {
  counts.value = data
}, () => {
  counts.value = []
})
function load(index: number) {
  page.value = index
  loading.value = true
  failed.value = false
  void task.run(() => getUserPage({ ...filters.value, pageNo: index, pageSize: index === 1 ? 8 : 7 }))
}
function refresh() {
  load(page.value)
  void totals.run(async () => {
    const results = await Promise.all([undefined, CommonStatusEnum.ENABLE, CommonStatusEnum.DISABLE].map(status =>
      getUserPage({ pageNo: 1, pageSize: 1, status })))
    return results.map(item => item.total)
  })
}
function search(data: UserPageReqVO) {
  filters.value = data
  load(1)
}
function open(id: number) {
  uni.navigateTo({ url: `/pages-system/user/detail/index?id=${id}` })
}
function subtitle(item: UserRespVO) {
  const position = item.postIds?.map(id => posts.value.get(id)).filter(Boolean).join('、')
  return [item.deptName || '未分配部门', position || item.username].join(' · ')
}
function emptyAction() {
  if (filtered.value) searchBar.value?.reset()
  else if (canAdd.value) editor.value?.open()
}
onMounted(async () => {
  uni.$on('system:user:reload', refresh)
  refresh()
  const positions = await getSimplePostList()
  posts.value = new Map(positions.map(p => [p.id, p.name]))
})
onUnload(() => {
  uni.$off('system:user:reload', refresh)
  task.invalidate()
  totals.invalidate()
})
</script>

<template>
  <yx-page title="用户管理" paging>
    <template #right>
      <view v-if="canAdd" class="yx-link px-32rpx" @click="editor?.open()">
        <wd-icon name="plus" size="46rpx" color="var(--yx-accent)" />
      </view>
    </template>
    <SearchForm ref="searchBar" :counts="counts" @search="search" />
    <scroll-view :key="page" scroll-y class="min-h-0 flex-1">
      <yx-state v-if="loading" loading title="正在加载" />
      <yx-state v-else-if="failed" title="加载失败" action="重新加载" @action="refresh" />
      <yx-state
        v-else-if="!list.length" :title="filtered ? '没有匹配的用户' : '还没有用户'"
        :icon="filtered ? 'search-line' : 'user-group'" :message="filtered ? '' : '新增后会自动同步到通讯录'"
        :action="filtered ? '清除筛选' : canAdd ? '＋ 新增用户' : ''" @action="emptyAction"
      />
      <template v-else>
        <yx-section>
          <yx-row v-for="(item, i) in list" :key="item.id" :title="item.nickname || item.username" :note="subtitle(item)" link strong :divider="i > 0" @click="open(item.id)">
            <template #leading>
              <yx-avatar :name="item.nickname || item.username" :src="item.avatar" />
            </template>
            <template #trailing>
              <yx-status v-if="item.status === CommonStatusEnum.ENABLE" tone="success" label="启用" />
              <yx-status v-else label="停用" />
            </template>
          </yx-row>
        </yx-section>
        <view v-if="pages > 1" class="flex items-center justify-around pb-36rpx">
          <view :class="page > 1 ? 'yx-link' : 'yx-muted'" @click="page > 1 && load(page - 1)">
            上一页
          </view>
          <text>{{ page }} / {{ pages }}</text>
          <view :class="page < pages ? 'yx-link' : 'yx-muted'" @click="page < pages && load(page + 1)">
            下一页
          </view>
        </view>
      </template>
    </scroll-view>
    <EditorSheet ref="editor" />
  </yx-page>
</template>
