<script setup lang="ts">
import { useToast } from '@wot-ui/ui/components/wd-toast'
import { useWorkspaceStore } from '@/store/workspace'
import { navigateBackPlus } from '@/utils'
import { currentKeys, moveKey } from '@/utils/workspace'
import { useWorkspaceMenus } from '../index'

definePage({ style: { navigationStyle: 'custom', navigationBarTitleText: '编辑常用应用 - 有序工作台' } })
const { groups, favorites, all } = useWorkspaceMenus()
const workspace = useWorkspaceStore()
const toast = useToast()
const query = ref('')
const selected = ref<string[]>([])
const selectedItems = computed(() => selected.value.flatMap(key => all.value.filter(item => item.key === key)))
const available = computed(() => groups.value.map(group => ({
  ...group,
  menus: group.menus.filter(menu => !selected.value.includes(menu.key) && menu.name.toLowerCase().includes(query.value.trim().toLowerCase())),
})).filter(group => group.menus.length))
onLoad(() => {
  selected.value = favorites.value.map(item => item.key)
})

function add(key: string) {
  if (selected.value.length >= 4) {
    toast.show('最多选择 4 项，请先移除一项')
    return
  }
  selected.value.push(key)
  query.value = ''
}
function save() {
  void workspace.save({ favorites: currentKeys(selected.value, all.value.map(item => item.key)) }, '已保存')
  navigateBackPlus()
}
</script>

<template>
  <yx-page title="编辑常用应用">
    <view class="yx-muted mx-36rpx mt-32rpx text-26rpx">
      最多选择 4 项，点击箭头调整顺序。
    </view>
    <yx-section>
      <yx-row v-for="(item, i) in selectedItems" :key="item.key" :title="item.name" :divider="i > 0">
        <template #leading>
          <yx-icon-tile :name="item.icon" :color="item.iconColor" />
        </template>
        <template #trailing>
          <view class="flex items-center">
            <view v-if="i" class="p-18rpx" @click="selected = moveKey(selected, i, -1)">
              <wd-icon name="arrow-up" size="32rpx" />
            </view>
            <view v-if="i < selectedItems.length - 1" class="p-18rpx" @click="selected = moveKey(selected, i, 1)">
              <wd-icon name="arrow-down" size="32rpx" />
            </view>
            <view class="p-18rpx" @click="selected.splice(i, 1)">
              <wd-icon name="minus-circle" size="40rpx" color="#df515f" />
            </view>
          </view>
        </template>
      </yx-row>
      <view v-if="!selectedItems.length" class="yx-muted p-32rpx text-center">
        从下方添加常用应用
      </view>
    </yx-section>
    <view class="mx-32rpx">
      <yx-search v-model="query" filled placeholder="搜索应用" />
    </view>
    <yx-section v-for="group in available" :key="group.key" :title="group.name">
      <yx-row v-for="(item, i) in group.menus" :key="item.key" :title="item.name" :divider="i > 0" @click="add(item.key)">
        <template #leading>
          <yx-icon-tile :name="item.icon" :color="item.iconColor" />
        </template>
        <template #trailing>
          <wd-icon name="plus-circle" size="40rpx" color="var(--yx-accent)" />
        </template>
      </yx-row>
    </yx-section>
    <yx-state v-if="!available.length" title="没有更多可添加的应用" />
    <yx-footer>
      <wd-button class="flex-1" type="primary" block @click="save">
        保存
      </wd-button>
    </yx-footer>
  </yx-page>
</template>
