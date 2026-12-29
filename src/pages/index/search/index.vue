<!-- 菜单搜索页 -->
<script lang="ts" setup>
import type { SearchableMenuItem } from '../index'
import { useWorkspaceStore } from '@/store/workspace'

import { getSearchableMenus, useMenuNavigate, useWorkspaceMenus } from '../index'

defineOptions({
  name: 'MenuSearch',
})

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '搜索应用 - 有序工作台',
  },
})

const { navigateToMenu } = useMenuNavigate()
const { recents } = useWorkspaceMenus()
const workspace = useWorkspaceStore()

const keyword = ref('') // 搜索关键词
const allMenus = ref<SearchableMenuItem[]>([]) // 全部可搜索菜单

const trimmedKeyword = computed(() => keyword.value.trim())

/** 子序列模糊匹配：sub 的字符按顺序出现在 str 中即可（如「用理」匹配「用户管理」） */
function isSubsequence(str: string, sub: string): boolean {
  if (!sub) {
    return true
  }
  let i = 0
  for (const ch of str) {
    if (ch === sub[i]) {
      i += 1
      if (i === sub.length) {
        return true
      }
    }
  }
  return false
}

/**
 * 计算菜单与各关键词的匹配分（-1 = 不匹配）
 *
 * 匹配范围：菜单名 + 模块名 + 二级分组 + 英文 key；多关键词需全部命中（AND）。
 * 打分用于排序：名称开头 > 名称包含 > 模块/分组/key 包含 > 名称子序列。
 */
function scoreMenu(menu: SearchableMenuItem, tokens: string[]): number {
  const name = menu.name.toLowerCase()
  const haystack = `${menu.name} ${menu.groupName} ${menu.subName} ${menu.key}`.toLowerCase()
  let total = 0
  for (const token of tokens) {
    if (name.startsWith(token)) {
      total += 100
    } else if (name.includes(token)) {
      total += 60
    } else if (haystack.includes(token)) {
      total += 35
    } else if (isSubsequence(name, token)) {
      total += 20
    } else {
      return -1
    }
  }
  return total
}

const results = computed<SearchableMenuItem[]>(() => {
  const kw = trimmedKeyword.value.toLowerCase()
  if (!kw) {
    return []
  }
  const tokens = kw.split(/\s+/).filter(Boolean)
  return allMenus.value
    .map(menu => ({ menu, score: scoreMenu(menu, tokens) }))
    .filter(item => item.score >= 0)
    .sort((a, b) => b.score - a.score)
    .map(item => item.menu)
}) // 模糊匹配 + 相关性排序的结果

/** 结果副标题：所属模块 · 二级分组 */
function groupLabel(menu: SearchableMenuItem): string {
  return menu.subName ? `${menu.groupName} · ${menu.subName}` : menu.groupName
}

/** 初始化 */
onLoad(() => {
  allMenus.value = getSearchableMenus()
})
</script>

<template>
  <yx-page title="搜索应用" paging>
    <view class="yx-tools">
      <yx-search v-model="keyword" placeholder="搜索应用名称或所属分组" focus />
    </view>
    <scroll-view class="min-h-0 flex-1" scroll-y>
      <yx-section v-if="!trimmedKeyword && recents.length" title="最近访问">
        <template #action>
          <view class="yx-link" @click="workspace.save({ recent: [] }, '已清空最近访问')">
            清空
          </view>
        </template>
        <yx-row v-for="(menu, i) in recents" :key="menu.key" :title="menu.name" link :divider="i > 0" @click="navigateToMenu(menu)">
          <template #leading>
            <yx-icon-tile :name="menu.icon" :color="menu.iconColor" />
          </template>
        </yx-row>
      </yx-section>
      <yx-section v-if="!trimmedKeyword || results.length" :title="trimmedKeyword ? '搜索结果' : '全部应用'">
        <yx-row v-for="(menu, i) in (trimmedKeyword ? results : allMenus)" :key="menu.key" :title="menu.name" :note="groupLabel(menu)" :divider="i > 0" link @click="navigateToMenu(menu)">
          <template #leading>
            <yx-icon-tile :name="menu.icon" :color="menu.iconColor" />
          </template>
        </yx-row>
      </yx-section>
      <yx-state v-else title="没有匹配的应用" icon="search-line" action="清除搜索" @action="keyword = ''" />
    </scroll-view>
  </yx-page>
</template>
