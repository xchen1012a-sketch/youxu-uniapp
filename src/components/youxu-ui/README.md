# 移动端布局复用指南

从现有页面选一个结构，替换数据和操作即可。`yx-*` 组件由 [easycom](../../easycom.json) 自动加载。组件只管展示与事件，接口、权限、路由和表单校验留在页面或组合函数里。

| 想做的页面 | 从这里开始 | 主要组合 |
| --- | --- | --- |
| 工作台 / 模块入口 | [工作台](../../pages/index/index.vue) | `yx-page hero tab` → `yx-section inside` → `yx-grid` + `yx-icon-tile` |
| 可搜索、筛选的列表 | [用户列表](../../pages-system/user/index.vue) | `yx-page paging` → `yx-search` + `yx-filter-tabs` → `yx-row` + 上一页 / 下一页 |
| 文件卡片 / 列表 | [文件列表](../../pages-infra/file/modules/file-list.vue) | `yx-grid` + `yx-file-cover`，传 `ext` 和可选的预览图 `src`，加载失败时显示文件类型 |
| 分组详情 | [用户详情](../../pages-system/user/detail/index.vue) | `yx-detail-page` + `yx-section` + `yx-info` + `yx-status` |
| 新增 / 编辑 | [用户表单](../../pages-system/user/form/index.vue) | `yx-form-page` 统一返回与提交，`wd-form` 内用 `yx-section` 分组 |
| 设置 / 个人中心 | [我的](../../pages/user/index.vue) | `yx-avatar` + `yx-section` + `yx-row`，右边插入开关或当前值 |
| 目录 / 选择器 | [通讯录](../../pages/contact/index.vue) | `yx-search` + `yx-grid` + `yx-row` + `yx-state` |
| 连续分页 | [消息](../../pages/message/index.vue) | `usePagedList` + z-paging，点按进入独立详情 |
| 通用管理列表 | [角色列表](../../pages-system/role/index.vue) | `yx-list-page` + `yx-filter-bar` + `yx-record-row`，点行预览，`@detail` 进入完整管理页 |

### 富文本

公告和邮件正文使用 `<yx-rich-text :content="content" />`，空值显示为空。只保留基础排版和 HTTP(S) 或站内绝对路径图片；不保留链接跳转、脚本和自定义样式。普通用户文本直接用插值。

## 复制一个可分页的列表

以下示例直接使用已有用户接口。在新模块中替换类型、查询函数、筛选字段和行内容。页面只维护查询条件；[usePagedList](../../hooks/usePagedList.ts) 负责衔接页码、总数、失败及过期响应。切换条件时调用 `reload()`，首次加载由 z-paging 触发。

```vue
<script setup lang="ts">
import type { UserRespVO } from '@/api/system/user'
import { ref } from 'vue'
import { getUserPage } from '@/api/system/user'
import { usePagedList } from '@/hooks/usePagedList'
import { navigateBackPlus } from '@/utils'

definePage({ style: { navigationStyle: 'custom' } })

const keyword = ref('')
const username = ref('')
const { list, forbidden, pagingRef, queryList, reload } = usePagedList<UserRespVO>(
  page => getUserPage({ ...page, username: username.value || undefined }),
)
function search(value: string) {
  username.value = value.trim()
  reload()
}
function update(value: string) {
  keyword.value = value
  if (!value && username.value) search('')
}
</script>

<template>
  <yx-list-page title="用户列表" paging @back="navigateBackPlus()">
    <view class="yx-tools">
      <yx-search :model-value="keyword" placeholder="输入账号后搜索" @update:model-value="update" @confirm="search" />
    </view>
    <z-paging
      ref="pagingRef" v-model="list" :fixed="false" class="min-h-0 flex-1"
      @query="queryList"
    >
      <template #empty="{ isLoadFailed }">
        <yx-list-empty
          empty="暂无用户" :filtered="!!username" :failed="isLoadFailed" :forbidden="forbidden"
          @retry="reload" @reset="update('')"
        />
      </template>
      <yx-section v-if="list.length">
        <yx-row
          v-for="(item, index) in list" :key="item.id"
          :title="item.nickname || item.username" :note="item.username" :divider="index > 0"
        />
      </yx-section>
    </z-paging>
  </yx-list-page>
</template>
```

## 选择页面骨架

- **筛选列表**：参考[角色筛选](../../pages-system/role/modules/search-form.vue)。`yx-filter-bar` 显示条件摘要，`useFilterDraft` 在打开时记录条件，关闭回退，搜索或重置才把条件交给列表。用 `hasFilter` 判断是否有条件，避免忽略数值 0 和布尔值 false。
- **详情**：参考[角色详情](../../pages-system/role/detail/index.vue)。用 `usePageRead().readPage` 包住读取，返回 true 表示就绪、false 表示记录不存在。请求抛错时，页面区分无权限和可重试失败。`yx-detail-page` 的 `primary` 控制主操作，`actions` 和 `can-delete` 控制更多菜单；操作权限和二次确认仍由页面处理。
- **表单**：参考[角色编辑](../../pages-system/role/form/index.vue)。`useFormDraft` 的快照只包含需要保存的字段，`prepare` 完成回填后记录初值，`dirty` 交给 `yx-form-page` 处理页面返回按钮。用 `runOnce` 包住校验和提交，成功后通知列表并调用 `finish`。同一页面不要重复挂底栏。
- **登录类页面**：复用 [AuthLayout](../../pages-core/auth/components/auth-layout.vue) 的品牌头和表单容器，认证逻辑留在各入口。

## 拼装页面

- **导航**：`yx-page` 对应自定义导航页。`title` 显示标题，`#right` 放操作，`back-url` 设置直接进入时的返回路径。底部导航页加 `tab`，渐变头部用 `hero`，独立滚动区用 `paging`。不要再套一个固定导航栏。
- **弹层**：`yx-sheet` 用 `v-model` 控制开关，`title` 为标题，`action` 和 `@confirm` 定义底部按钮。编辑时传 `dirty` 防止误关，提交中传 `loading`；依赖选择器实例回显名称时用 `retain` 保留已挂载的内容。示例见[应用和联系人选择](../../pages/index/components/workspace-sheet.vue)。
- **卡片**：`yx-section` 默认标题在卡片外，`inside` 移入卡片，`#action` 放右侧操作，父容器已有间距时用 `flush`。独立记录有长按等原生事件时，在原生 view 上加 `yx-record` 类。
- **内容**：`yx-row` 用 `#leading` 放头像或图标，`#trailing` 放状态或开关；`link` 只显示箭头，跳转由页面绑定。只读字段用 `yx-info`，空值统一显示「—」。`yx-grid` 默认四列，`columns` 和 `gap`（rpx）可调。
- **反馈**：`yx-filter-tabs` 用 `labels`、`active` 和 `@select` 管理选中下标，默认插槽可放筛选入口。非分页内容用 `yx-state` 区分加载、空数据和失败；传 `action="重试"` 并绑定 `@action` 可重试。
- **操作**：`yx-footer` 放在页面末尾、滚动容器外，已预留底部空间和安全区。一个按钮用 `block`，多个按钮放入 `<view class="yx-detail-footer-actions">`。提交中禁用重复操作。

## 换项目时

1. 在[菜单模块](../../menu/modules)配置分组、稳定的 key、路由和权限。由 [useWorkspaceMenus](../../pages/index/index.ts) 按当前权限生成可见应用，常用和最近访问复用同一份数据。
2. [常用应用](../../utils/workspace.ts)首次从可用菜单选 4 项，允许主动清空；兼容旧版已选的更多项目。[本地偏好](../../store/workspace.ts)按登录租户、用户和访问租户隔离，只保存菜单 key 和星标联系人 ID，新访问按时间去重保留最近 8 项。
3. 品牌色在[主题配置](../../store/theme.ts)维护；背景、文字、间距、圆角用[全局变量](../../style/index.scss)。用户从「我的 → 外观与布局」切换主题色和工作台布局，无需复制页面样式。
4. 运行与校验见[仓库说明](../../../README.md#测试与构建)。保留真实登录、权限与后端校验，检查空权限、切租户、长文本、小屏和底部安全区。
