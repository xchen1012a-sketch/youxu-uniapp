<script setup lang="ts">
import type { UserSimpleRespVO } from '@/api/system/user'
import type { MenuItem } from '../index'
import { getSimpleUserList } from '@/api/system/user'
import { useAccess } from '@/hooks/useAccess'
import { useWorkspaceStore } from '@/store/workspace'
import { currentKeys, moveKey } from '@/utils/workspace'
import { useMenuNavigate, useWorkspaceMenus } from '../index'

type Mode = 'search' | 'catalog' | 'recent' | 'favorites' | 'stars'
interface Entry {
  key: string
  name: string
  icon?: string
  iconColor?: string
  avatar?: string
}

const titles = { search: '搜索应用', catalog: '全部应用', recent: '最近访问', favorites: '编辑常用应用', stars: '管理星标联系人' }
const workspace = useWorkspaceStore()
const { groups, favorites, recents, all } = useWorkspaceMenus()
const { navigateToMenu } = useMenuNavigate()
const { hasAccessByCodes } = useAccess()
const visible = ref(false)
const mode = ref<Mode>('search')
const group = ref('')
const query = ref('')
const selected = ref<string[]>([])
const original = ref<string[]>([])
const dirty = computed(() => editing.value && JSON.stringify(selected.value) !== JSON.stringify(original.value))
const people = ref<UserSimpleRespVO[]>([])
const loading = ref(false)
const failed = ref(false)
const stars = computed(() => mode.value === 'stars')
const editing = computed(() => stars.value || mode.value === 'favorites')
const category = computed(() => groups.value.find(item => item.key === group.value))
const pool = computed<Entry[]>(() => {
  if (stars.value) return people.value.map(p => ({ key: String(p.id), name: p.nickname, avatar: p.avatar }))
  if (mode.value === 'recent') return recents.value
  if (mode.value === 'catalog') return category.value?.menus || []
  return all.value
})
const chosen = computed(() => selected.value.flatMap(key => pool.value.filter(item => item.key === key)))
const available = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  return pool.value.filter(item => !selected.value.includes(item.key) && [item.name, item.key].some(value => value.toLowerCase().includes(keyword)))
})
const action = computed(() => {
  if (mode.value === 'recent') return recents.value.length ? '清空记录' : '去工作台'
  if (loading.value || failed.value || (stars.value && !people.value.length)) return ''
  return editing.value ? '保存' : ''
})
let version = 0
watch(() => workspace.scope, () => {
  version++
  visible.value = false
  people.value = []
})
onUnmounted(() => {
  version++
})
async function open(next: Mode, key = '', members?: UserSimpleRespVO[]) {
  const current = ++version
  mode.value = next
  query.value = ''
  group.value = key
  failed.value = false
  loading.value = false
  selected.value = next === 'favorites' ? favorites.value.map(item => item.key) : []
  original.value = [...selected.value]
  visible.value = true
  if (next !== 'stars') return
  loading.value = true
  try {
    const data = members || await getSimpleUserList()
    if (current !== version) return
    people.value = data
    selected.value = currentKeys(workspace.stars, data.map(p => p.id)).map(String)
    original.value = [...selected.value]
  } catch {
    if (current === version) failed.value = true
  } finally {
    if (current === version) loading.value = false
  }
}
function visit(item: MenuItem) {
  visible.value = false
  navigateToMenu(item)
}
function pick(key: string) {
  if (!editing.value) {
    const target = all.value.find(item => item.key === key)
    if (target) visit(target)
    return
  }
  if (selected.value.length >= 4) {
    uni.showToast({ title: '最多 4 项，请先移除一项', icon: 'none' })
    return
  }
  selected.value.push(key)
  query.value = ''
}
function confirm() {
  visible.value = false
  if (mode.value === 'recent') {
    if (!recents.value.length) {
      uni.switchTab({ url: '/pages/index/index' })
      return
    }
    void workspace.save({ recent: [] }, '已清空最近访问')
    return
  }
  if (!editing.value || loading.value || failed.value) return
  const keys = chosen.value.map(item => item.key)
  const memberIds = new Map(people.value.map(p => [String(p.id), p.id]))
  const ids = keys.map(key => memberIds.get(key)).filter(id => id != null)
  void workspace.save(stars.value ? { stars: ids } : { favorites: keys }, '已保存')
}
function addUser() {
  visible.value = false
  uni.navigateTo({ url: '/pages-system/user/form/index' })
}
defineExpose({ open })
</script>

<template>
  <yx-sheet v-model="visible" :title="category?.name || titles[mode]" :action="action" :dirty="dirty" @confirm="confirm">
    <yx-state v-if="loading" loading title="正在加载联系人" />
    <yx-state v-else-if="failed" title="加载失败" action="重试" @action="open('stars')" />
    <yx-state v-else-if="stars && !people.length" title="团队还没有成员" :action="hasAccessByCodes(['system:user:create']) ? '新增用户' : ''" @action="addUser" />
    <template v-else>
      <view v-if="editing" class="pb-16rpx">
        <view class="yx-muted px-32rpx pb-12rpx text-26rpx">
          最多选择 4 项，点箭头调整顺序，点减号移除。
        </view>
        <yx-row v-for="(item, i) in chosen" :key="item.key" :title="item.name" strong :divider="i > 0">
          <template #leading>
            <yx-avatar v-if="stars" :name="item.name" :src="item.avatar" :size="68" />
            <yx-icon-tile v-else :name="item.icon || 'apps'" :color="item.iconColor" solid />
          </template>
          <template #trailing>
            <view class="flex items-center">
              <view v-if="i" aria-label="上移" role="button" class="p-18rpx" @click="selected = moveKey(selected, i, -1)">
                <wd-icon name="arrow-up" size="32rpx" />
              </view>
              <view v-if="i < chosen.length - 1" aria-label="下移" role="button" class="p-18rpx" @click="selected = moveKey(selected, i, 1)">
                <wd-icon name="arrow-down" size="32rpx" />
              </view>
              <view class="remove-pin p-18rpx" role="button" aria-label="移除" @click="selected.splice(i, 1)">
                <wd-icon name="minus-circle" size="40rpx" color="var(--yx-danger)" />
              </view>
            </view>
          </template>
        </yx-row>
        <view v-if="!chosen.length" class="yx-muted p-32rpx text-26rpx">
          当前未选择，点击下方的加号添加。
        </view>
      </view>
      <view v-if="mode !== 'recent'" class="yx-tools">
        <yx-search v-model="query" :focus="mode === 'search'" :placeholder="stars ? '搜索联系人' : '输入应用名称'" />
      </view>
      <template v-if="mode === 'search' && !query.trim() && recents.length">
        <view class="yx-block-title">
          最近访问
        </view>
        <yx-row v-for="item in recents.slice(0, 3)" :key="`recent-${item.key}`" :title="item.name" link @click="visit(item)">
          <template #leading>
            <yx-icon-tile :name="item.icon" :color="item.iconColor" />
          </template>
        </yx-row>
        <view class="yx-block-title">
          所有应用
        </view>
      </template>
      <yx-row v-for="(item, index) in available" :key="item.key" :title="item.name" :divider="index > 0" :link="!editing" @click="pick(item.key)">
        <template #leading>
          <yx-avatar v-if="stars" :name="item.name" :src="item.avatar" :size="68" />
          <yx-icon-tile v-else :name="item.icon || 'apps'" :color="item.iconColor" />
        </template>
        <template #trailing>
          <wd-icon v-if="editing" name="plus" color="var(--yx-accent)" size="38rpx" />
        </template>
      </yx-row>
      <view v-if="!available.length" class="yx-muted p-48rpx text-center">
        {{ mode === 'recent' ? '还没有访问记录' : editing ? '没有更多可选项' : '没有匹配的应用' }}
      </view>
    </template>
  </yx-sheet>
</template>
