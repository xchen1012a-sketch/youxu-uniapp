<!-- 邮箱账号详情页 -->
<script lang="ts" setup>
import type { MailAccountRespVO } from '@/api/system/mail/account'
import { usePageRead } from '@/hooks/usePageRead'

import { onUnload } from '@dcloudio/uni-app'
import { onMounted, ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { deleteMailAccount, getMailAccount } from '@/api/system/mail/account'
import { useAccess } from '@/hooks/useAccess'
import { delay, navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '邮箱账号详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const dialog = useDialog()
const toast = useToast()
const detailData = ref<MailAccountRespVO>()
const deleting = ref(false)

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/mail/index')
}

/** 加载邮箱账号详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  if (deleting.value) return
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getMailAccount(id)
    return !!detailData.value
  })
}

/** 编辑邮箱账号 */
function handleEdit() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  uni.navigateTo({
    url: `/pages-system/mail/account/form/index?id=${id}`,
  })
}

/** 删除邮箱账号 */
async function handleDelete() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  try {
    await dialog.confirm({
      title: '提示',
      msg: '确定要删除该邮箱账号吗？',
    })
  } catch {
    return
  }
  deleting.value = true
  try {
    // 发起删除
    await deleteMailAccount(id)
    toast.success('删除成功')
    // 通知列表刷新并返回
    uni.$emit('system:mail-account:reload')
    delay(handleBack)
  } finally {
    deleting.value = false
  }
}

/** 初始化 */
onMounted(async () => {
  uni.$on('system:mail-account:reload', getDetail)
  await getDetail()
})

/** 卸载 */
onUnload(() => {
  uni.$off('system:mail-account:reload', getDetail)
})
</script>

<template>
  <yx-detail-page
    title="邮箱账号详情" :state="loadState" :busy="deleting" :primary="hasAccessByCodes(['system:mail-account:update']) ? '编辑邮箱账号' : ''"
    :can-delete="hasAccessByCodes(['system:mail-account:delete'])"
    @retry="getDetail" @back="handleBack"
    @primary="handleEdit" @delete="handleDelete"
  >
    <!-- 详情内容 -->
    <yx-section title="基本信息">
      <yx-info label="编号" :value="detailData?.id" />
      <yx-info label="邮箱" :value="detailData?.mail" />
      <yx-info label="用户名" :value="detailData?.username" />
      <yx-info label="SMTP 服务器域名" :value="detailData?.host" />
      <yx-info label="SMTP 服务器端口" :value="detailData?.port" />
      <yx-info label="是否开启 SSL">
        <dict-tag :type="DICT_TYPE.INFRA_BOOLEAN_STRING" :value="detailData?.sslEnable" />
      </yx-info>
      <yx-info label="是否开启 STARTTLS">
        <dict-tag :type="DICT_TYPE.INFRA_BOOLEAN_STRING" :value="detailData?.starttlsEnable" />
      </yx-info>
      <yx-info label="创建时间" :value="formatDateTime(detailData?.createTime)" />
    </yx-section>
  </yx-detail-page>
</template>
