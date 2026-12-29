<script setup lang="ts">
import { menuLayout, setMenuLayout, useMenuNavigate, useWorkspaceMenus } from '../index'
import MenuGrid from './menu-grid.vue'

const emit = defineEmits<{ edit: [], catalog: [key: string] }>()
const { groups, favorites } = useWorkspaceMenus()
const { navigateToMenu } = useMenuNavigate()
const active = ref(0)
const isList = computed(() => menuLayout.value === 'list')
const labels = computed(() => groups.value.map(group => group.name))
const current = computed(() => groups.value[active.value]?.menus || [])
const limit = computed(() => isList.value ? 4 : 12)
const visible = computed(() => current.value.slice(0, limit.value))

watch(labels, () => {
  if (active.value >= labels.value.length) active.value = 0
})
function select(index: number) {
  active.value = index
}
function toggleLayout() {
  setMenuLayout(isList.value ? 'grid' : 'list')
}
function edit() {
  emit('edit')
}
</script>

<template>
  <view v-if="groups.length" class="pb-2rpx">
    <yx-section v-if="favorites.length" inside title="常用应用">
      <template #action>
        <view class="yx-link" @click="edit">
          <wd-icon name="edit" size="30rpx" />编辑
        </view>
      </template>
      <MenuGrid :menus="favorites" featured @add="edit" />
    </yx-section>
    <yx-section inside title="全部应用">
      <template #action>
        <view class="yx-link px-16rpx" role="button" :aria-label="isList ? '切换到宫格' : '切换到列表'" @click="toggleLayout">
          <wd-icon :name="isList ? 'apps' : 'unordered-list'" size="38rpx" color="var(--yx-text)" />
        </view>
      </template>
      <view v-if="labels.length > 1" class="mx-34rpx">
        <yx-filter-tabs :labels="labels" :active="active" compact @select="select" />
      </view>
      <template v-if="isList">
        <yx-row v-for="(item, index) in visible" :key="item.key" :title="item.name" link :divider="index > 0" @click="navigateToMenu(item)">
          <template #leading>
            <yx-icon-tile :name="item.icon" :color="item.iconColor" />
          </template>
        </yx-row>
      </template>
      <MenuGrid v-else :menus="visible" />
      <view v-if="current.length > limit" class="expand" @click="emit('catalog', groups[active].key)">
        {{ `查看全部 ${current.length} 项` }}
        <wd-icon name="arrow-right" size="26rpx" />
      </view>
    </yx-section>
    <yx-section v-if="!favorites.length">
      <view class="yx-link h-100rpx justify-center" @click="edit">
        <wd-icon name="plus" />添加常用应用
      </view>
    </yx-section>
  </view>
  <yx-state v-else title="暂无可用应用" message="请联系管理员确认访问权限" icon="apps" />
</template>

<style scoped>
.expand {
  margin: 0 34rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  border-top: 1px solid var(--yx-line);
  color: var(--yx-text);
  font-size: 26rpx;
  height: 102rpx;
}
</style>
