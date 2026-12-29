<!-- 邮件模板详情页 -->
<script lang="ts" setup>
import type { MailAccountSimpleRespVO } from '@/api/system/mail/account'
import type { MailTemplateRespVO } from '@/api/system/mail/template'
import { usePageRead } from '@/hooks/usePageRead'

import { onUnload } from '@dcloudio/uni-app'
import { onMounted, ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { getSimpleMailAccountList } from '@/api/system/mail/account'
import { deleteMailTemplate, getMailTemplate } from '@/api/system/mail/template'
import { useAccess } from '@/hooks/useAccess'
import { delay, navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

import SendForm from './modules/send-form.vue'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '邮件模板详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const dialog = useDialog()
const toast = useToast()
const detailData = ref<MailTemplateRespVO>()
const deleting = ref(false)
const sendVisible = ref(false) // 发送测试邮件弹窗显示状态
const accountList = ref<MailAccountSimpleRespVO[]>([]) // 邮箱账号名称映射

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/mail/index')
}

/** 加载邮箱账号列表 */
async function loadAccountList() {
  try {
    accountList.value = await getSimpleMailAccountList()
  } catch {
    // 账号名称加载失败时退回显示账号编号，不影响详情加载
    accountList.value = []
  }
}

/** 获取邮箱账号名称 */
function getAccountMail(accountId?: number) {
  return accountList.value.find(item => item.id === accountId)?.mail
}

/** 加载邮件模板详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  if (deleting.value) return
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getMailTemplate(id)
    return !!detailData.value
  })
}

/** 编辑邮件模板 */
function handleEdit() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  uni.navigateTo({
    url: `/pages-system/mail/template/form/index?id=${id}`,
  })
}

/** 删除邮件模板 */
async function handleDelete() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  try {
    await dialog.confirm({
      title: '提示',
      msg: '确定要删除该邮件模板吗？',
    })
  } catch {
    return
  }
  deleting.value = true
  try {
    // 发起删除
    await deleteMailTemplate(id)
    toast.success('删除成功')
    // 通知列表刷新并返回
    uni.$emit('system:mail-template:reload')
    delay(handleBack)
  } finally {
    deleting.value = false
  }
}

/** 打开发送测试邮件弹窗 */
function handleSendTest() {
  sendVisible.value = true
}

/** 初始化 */
onMounted(async () => {
  uni.$on('system:mail-template:reload', getDetail)
  await loadAccountList()
  await getDetail()
})

/** 卸载 */
onUnload(() => {
  uni.$off('system:mail-template:reload', getDetail)
})
</script>

<template>
  <yx-detail-page
    title="邮件模板详情" :state="loadState" :busy="deleting" :primary="hasAccessByCodes(['system:mail-template:update']) ? '编辑邮件模板' : ''"
    :can-delete="hasAccessByCodes(['system:mail-template:delete'])"
    :actions="hasAccessByCodes(['system:mail-template:send-mail']) ? [{ name: '发送测试', value: 'test' }] : []" @retry="getDetail"
    @back="handleBack" @primary="handleEdit"
    @delete="handleDelete" @select="handleSendTest"
  >
    <!-- 详情内容 -->
    <yx-section title="基本信息">
      <yx-info label="模板编号" :value="detailData?.id" />
      <yx-info label="模板名称" :value="detailData?.name" />
      <yx-info label="模板编码" :value="detailData?.code" />
      <yx-info label="邮箱账号" :value="getAccountMail(detailData?.accountId) || detailData?.accountId" />
      <yx-info label="发送人名称" :value="detailData?.nickname" />
      <yx-info label="模板标题" :value="detailData?.title" />
      <yx-info label="开启状态">
        <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="detailData?.status" />
      </yx-info>
      <yx-info label="模板内容">
        <yx-rich-text :content="detailData?.content" />
      </yx-info>
      <yx-info label="备注" :value="detailData?.remark" />
      <yx-info label="创建时间" :value="formatDateTime(detailData?.createTime)" />
    </yx-section>

    <!-- 发送测试邮件弹窗 -->
    <SendForm v-model="sendVisible" :template="detailData" />
  </yx-detail-page>
</template>
