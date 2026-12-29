<!-- 文件配置详情页 -->
<script lang="ts" setup>
import type { FileConfigRespVO } from '@/api/infra/file-config'
import { usePageRead } from '@/hooks/usePageRead'

import { onShow } from '@dcloudio/uni-app'
import { computed, ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { deleteFileConfig, getFileConfig } from '@/api/infra/file-config'
import { useAccess } from '@/hooks/useAccess'
import { delay, navigateBackPlus } from '@/utils'
import { DICT_TYPE, InfraFileStorageEnum } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '文件配置详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const toast = useToast()
const dialog = useDialog()
const detailData = ref<FileConfigRespVO>()
const deleting = ref(false)
const isLocalLike = computed(() => [InfraFileStorageEnum.LOCAL, InfraFileStorageEnum.FTP, InfraFileStorageEnum.SFTP].includes(detailData.value?.storage as number)) // 本地/FTP/SFTP
const isFtpLike = computed(() => [InfraFileStorageEnum.FTP, InfraFileStorageEnum.SFTP].includes(detailData.value?.storage as number)) // FTP/SFTP
const isFtp = computed(() => detailData.value?.storage === InfraFileStorageEnum.FTP)
const isS3 = computed(() => detailData.value?.storage === InfraFileStorageEnum.S3) // S3

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-infra/file/index')
}

/** 加载文件配置详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  if (deleting.value) return
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    detailData.value = await getFileConfig(id)
    return !!detailData.value
  })
}

/** 编辑文件配置 */
function handleEdit() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  uni.navigateTo({
    url: `/pages-infra/file/config/form/index?id=${id}`,
  })
}

/** 删除文件配置 */
async function handleDelete() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  try {
    await dialog.confirm({
      title: '提示',
      msg: '确定要删除该文件配置吗？',
    })
  } catch {
    return
  }
  deleting.value = true
  try {
    // 发起删除
    await deleteFileConfig(id)
    toast.success('删除成功')
    // 通知列表刷新并返回
    uni.$emit('infra:file-config:reload')
    delay(handleBack)
  } finally {
    deleting.value = false
  }
}

/** 初始化 */
onShow(getDetail)
</script>

<template>
  <yx-detail-page
    title="文件配置详情" :state="loadState" :busy="deleting" :primary="hasAccessByCodes(['infra:file-config:update']) ? '编辑文件配置' : ''"
    :can-delete="hasAccessByCodes(['infra:file-config:delete'])"
    @retry="getDetail" @back="handleBack"
    @primary="handleEdit" @delete="handleDelete"
  >
    <!-- 详情内容 -->
    <yx-section title="基本信息">
      <yx-info label="配置编号" :value="detailData?.id" />
      <yx-info label="配置名" :value="detailData?.name" />
      <yx-info label="存储器">
        <dict-tag :type="DICT_TYPE.INFRA_FILE_STORAGE" :value="detailData?.storage" />
      </yx-info>
      <yx-info label="主配置">
        <dict-tag :type="DICT_TYPE.INFRA_BOOLEAN_STRING" :value="detailData?.master" />
      </yx-info>
      <yx-info label="备注" :value="detailData?.remark" />
      <yx-info label="创建时间" :value="formatDateTime(detailData?.createTime)" />

    <!-- 存储配置详情 -->
    </yx-section>
    <yx-section v-if="detailData?.config" title="存储配置">
      <!-- Local / FTP / SFTP 配置 -->
      <template v-if="isLocalLike">
        <yx-info label="基础路径" :value="detailData.config.basePath" />
        <template v-if="isFtpLike">
          <yx-info label="主机地址" :value="detailData.config.host" />
          <yx-info label="主机端口" :value="detailData.config.port" />
          <yx-info label="用户名" :value="detailData.config.username" />
          <yx-info label="密码" :value="detailData.config.password" />
        </template>
        <yx-info v-if="isFtp" label="连接模式" :value="detailData.config.mode === 'Active' ? '主动模式' : '被动模式'" />
      </template>
      <!-- S3 配置 -->
      <template v-if="isS3">
        <yx-info label="节点地址" :value="detailData.config.endpoint" />
        <yx-info label="存储 bucket" :value="detailData.config.bucket" />
        <yx-info label="accessKey" :value="detailData.config.accessKey" />
        <yx-info label="accessSecret" :value="detailData.config.accessSecret" />
        <yx-info label="Path Style" :value="detailData.config.enablePathStyleAccess ? '启用' : '禁用'" />
        <yx-info label="公开访问" :value="detailData.config.enablePublicAccess ? '公开' : '私有'" />
        <yx-info label="区域" :value="detailData.config.region" />
      </template>
      <!-- 通用配置 -->
      <yx-info label="自定义域名" :value="detailData.config.domain" />
    </yx-section>
  </yx-detail-page>
</template>
