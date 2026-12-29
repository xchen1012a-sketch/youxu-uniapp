<!-- 应用设置页 -->
<script lang="ts" setup>
import { onMounted, ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { navigateBackPlus } from '@/utils'
import { cacheSizeKB, clearLocalCache } from '@/utils/cache'

definePage({
  style: {
    navigationBarTitleText: '应用设置 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const appTitle = import.meta.env.VITE_APP_TITLE
const toast = useToast()
const dialog = useDialog()
const version = ref('1.0.0') // 当前版本号
const storageSize = ref('') // 本地缓存大小

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages/user/index')
}

/** 获取应用版本号 */
function getAppVersion() {
  // #ifdef APP-PLUS
  const appInfo = uni.getSystemInfoSync()
  version.value = appInfo.appVersion || '1.0.0'
  // #endif
}

/** 获取本地缓存大小 */
function getStorageSize() {
  storageSize.value = `${cacheSizeKB()}KB`
}

/** 显示版本信息 */
function handleShowVersion() {
  toast.info(`当前版本：v${version.value}`)
}

/** 清除缓存 */
async function handleClearCache() {
  try {
    await dialog.confirm({
      title: '提示',
      msg: '清除本地字典缓存？登录状态、个人偏好和未同步的改动将保留。',
    })
  } catch {
    return
  }

  try {
    clearLocalCache()
    getStorageSize()
    toast.success('缓存清除成功')
  } catch {
    toast.error('缓存清除失败')
  }
}

/** 跳转到用户协议 */
function handleGoAgreement() {
  uni.navigateTo({ url: '/pages-core/user/settings/agreement/index' })
}

/** 跳转到隐私协议 */
function handleGoPrivacy() {
  uni.navigateTo({ url: '/pages-core/user/settings/privacy/index' })
}

/** 初始化 */
onMounted(() => {
  getStorageSize()
  getAppVersion()
})
</script>

<template>
  <yx-page title="应用设置" custom-back @back="handleBack">
    <view class="flex flex-col items-center gap-24rpx py-60rpx">
      <yx-logo :size="132" />
      <text class="text-40rpx font-semibold">{{ appTitle }}</text>
    </view>
    <yx-section>
      <yx-row title="当前版本" :value="`v${version}`" link @click="handleShowVersion">
        <template #leading>
          <yx-icon-tile name="info-circle" />
        </template>
      </yx-row>
      <yx-row title="本地缓存" :value="storageSize" divider link @click="handleClearCache">
        <template #leading>
          <yx-icon-tile name="delete" color="#e88a22" />
        </template>
      </yx-row>
    </yx-section>
    <!-- 底部协议 -->
    <view class="mt-80rpx flex flex-col items-center">
      <view class="mb-40rpx flex items-center text-26rpx">
        <text class="yx-action" @click="handleGoAgreement">《用户协议》</text>
        <text class="text-gray-500">与</text>
        <text class="yx-action" @click="handleGoPrivacy">《隐私协议》</text>
      </view>
    </view>
  </yx-page>
</template>
