<!-- 菜单详情页 -->
<script lang="ts" setup>
import type { MenuRespVO, MenuSimpleRespVO } from '@/api/system/menu'
import { usePageRead } from '@/hooks/usePageRead'

import { onUnload } from '@dcloudio/uni-app'
import { onMounted, ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { deleteMenu, getMenu, getSimpleMenuList } from '@/api/system/menu'
import { useAccess } from '@/hooks/useAccess'
import { delay, navigateBackPlus } from '@/utils'
import { DICT_TYPE, SystemMenuTypeEnum } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '菜单详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const dialog = useDialog()
const toast = useToast()
const detailData = ref<MenuRespVO>()
const deleting = ref(false)
const parentMenuName = ref<string>() // 上级菜单名称链

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/menu/index')
}

/** 获取上级菜单名称链，如“系统管理 / 用户管理” */
function getParentMenuName(menuList: MenuSimpleRespVO[], parentId: number) {
  const menuMap = new Map<number, MenuSimpleRespVO>()
  menuList.forEach((item) => {
    if (item.id !== undefined) {
      menuMap.set(item.id, item)
    }
  })

  // 通过 parentId 逐级查找父菜单，构建名称链
  const names: string[] = []
  const visitedIds = new Set<number>()
  let currentParentId = parentId
  while (currentParentId && !visitedIds.has(currentParentId)) {
    visitedIds.add(currentParentId)
    const parent = menuMap.get(currentParentId)
    if (!parent) {
      break
    }
    names.unshift(parent.name)
    currentParentId = parent.parentId
  }
  return names.length > 0 ? names.join(' / ') : undefined
}

/** 加载菜单详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  if (deleting.value) return
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getMenu(id)
    if (!detailData.value) return false
    // 加载上级菜单名称
    const parentId = detailData.value.parentId
    if (parentId === 0) {
      parentMenuName.value = '主类目'
    } else {
      const menuList = await getSimpleMenuList()
      parentMenuName.value = getParentMenuName(menuList, parentId)
    }
    return !!detailData.value
  })
}

/** 编辑菜单 */
function handleEdit() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  uni.navigateTo({
    url: `/pages-system/menu/form/index?id=${id}`,
  })
}

/** 删除菜单 */
async function handleDelete() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  try {
    await dialog.confirm({
      title: '提示',
      msg: '确定要删除该菜单吗？',
    })
  } catch {
    return
  }
  deleting.value = true
  try {
    // 发起删除
    await deleteMenu(id)
    toast.success('删除成功')
    // 通知列表刷新并返回
    uni.$emit('system:menu:reload')
    delay(handleBack)
  } finally {
    deleting.value = false
  }
}

/** 初始化 */
onMounted(async () => {
  uni.$on('system:menu:reload', getDetail)
  await getDetail()
})

/** 卸载 */
onUnload(() => {
  uni.$off('system:menu:reload', getDetail)
})
</script>

<template>
  <yx-detail-page
    title="菜单详情" :state="loadState" :busy="deleting" :primary="hasAccessByCodes(['system:menu:update']) ? '编辑菜单' : ''"
    :can-delete="hasAccessByCodes(['system:menu:delete'])"
    @retry="getDetail" @back="handleBack"
    @primary="handleEdit" @delete="handleDelete"
  >
    <!-- 详情内容 -->
    <yx-section title="基本信息">
      <yx-info label="菜单名称" :value="detailData?.name" />
      <yx-info label="菜单类型">
        <dict-tag :type="DICT_TYPE.SYSTEM_MENU_TYPE" :value="detailData?.type" />
      </yx-info>
      <yx-info label="上级菜单" :value="parentMenuName" />
      <yx-info label="显示排序" :value="detailData?.sort" />
      <yx-info label="路由地址" :value="detailData?.path" />
      <yx-info v-if="detailData?.type === SystemMenuTypeEnum.MENU" label="组件路径" :value="detailData?.component" />
      <yx-info v-if="detailData?.type === SystemMenuTypeEnum.MENU" label="组件名称" :value="detailData?.componentName" />
      <yx-info v-if="detailData?.type !== SystemMenuTypeEnum.DIR" label="权限标识" :value="detailData?.permission" />
      <yx-info label="菜单状态">
        <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="detailData?.status" />
      </yx-info>
      <yx-info v-if="detailData?.type !== SystemMenuTypeEnum.BUTTON" label="显示状态">
        <wd-tag v-if="detailData?.visible" type="success" variant="plain">
          显示
        </wd-tag>
        <wd-tag v-else type="warning" variant="plain">
          隐藏
        </wd-tag>
      </yx-info>
      <yx-info v-if="detailData?.type === SystemMenuTypeEnum.MENU" label="缓存状态">
        <wd-tag v-if="detailData?.keepAlive" type="success" variant="plain">
          缓存
        </wd-tag>
        <wd-tag v-else type="default" variant="plain">
          不缓存
        </wd-tag>
      </yx-info>
      <yx-info label="创建时间" :value="formatDateTime(detailData?.createTime)" />
    </yx-section>
  </yx-detail-page>
</template>
