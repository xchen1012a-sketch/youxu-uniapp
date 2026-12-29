<!-- 个人中心页 -->
<script lang="ts" setup>
import type { UserProfileRespVO } from '@/api/system/user/profile'

import { onMounted, ref } from 'vue'

import { useAccess } from '@/hooks/useAccess'
import { useTeamName } from '@/hooks/useTeamName'
import ProfileSheet from './components/profile-sheet.vue'
import { useToast } from '@wot-ui/ui/components/wd-toast'
import { storeToRefs } from 'pinia'

import { getUserProfile } from '@/api/system/user/profile'
import { useLoginScan } from '@/hooks/useLoginScan'
import { useTenantVisit } from '@/hooks/useTenantVisit'
import { useThemeStore } from '@/store/theme'
import WorkspaceSheet from '../index/components/workspace-sheet.vue'
import Preferences from './components/preferences.vue'
import { LOGIN_PAGE } from '@/router/config'
import { useUserStore } from '@/store'
import { useTokenStore } from '@/store/token'

import TenantVisitPicker from './components/tenant-visit-picker.vue'

definePage({
  style: {
    navigationStyle: 'custom',
    navigationBarTitleText: '我的 - 有序工作台',
  },
})

const { hasAccessByCodes } = useAccess()
const userStore = useUserStore()
function loginHistory() {
  panel.value = undefined
  uni.navigateTo({ url: '/pages-system/login-log/index' })
}
const tokenStore = useTokenStore()
const toast = useToast()
const team = useTeamName()
const profile = ref<InstanceType<typeof ProfileSheet>>()
const panel = ref<'badge' | 'about' | 'security' | 'logout'>()
const panelInfo = {
  badge: { title: '消息提醒', action: '' },
  about: { title: '关于有序', action: '' },
  security: { title: '账号与安全', action: '' },
  logout: { title: '退出登录', action: '确认退出' },
}
const appName = import.meta.env.VITE_APP_TITLE
const version = uni.getSystemInfoSync().appVersion || '1.0.0'
function setBadge(value: boolean) {
  theme.showBadge = value
  panel.value = undefined
}
const { canVisit, handleTenantConfirm } = useTenantVisit()
const handleScan = useLoginScan()
const theme = useThemeStore()
const preferences = ref<InstanceType<typeof Preferences>>()
const sheet = ref<InstanceType<typeof WorkspaceSheet>>()
const { userInfo } = storeToRefs(userStore)
const userProfile = ref<UserProfileRespVO | null>(null) // 用户详细信息

/** 跳转到个人资料 */
function handleGoProfile() {
  profile.value?.open()
}

/** 跳转到账号安全 */
function handleGoSecurity() {
  panel.value = undefined
  uni.navigateTo({ url: '/pages-core/user/security/index' })
}

/** 跳转到应用设置 */
function handleGoSettings() {
  panel.value = undefined
  uni.navigateTo({ url: '/pages-core/user/settings/index' })
}

/** 退出登录 */
async function handleLogout() {
  if (panel.value !== 'logout') return
  panel.value = undefined
  await tokenStore.logout()
  toast.success('退出登录成功')
  setTimeout(() => {
    uni.reLaunch({ url: LOGIN_PAGE })
  }, 500)
}

/** 初始化 */
onMounted(async () => {
  // 用户不存在时个人资料接口会报错，需先查询权限信息
  const permissionInfo = await userStore.fetchUserInfo()
  if (!permissionInfo) {
    await tokenStore.logout()
    toast.error('用户信息不存在，请重新登录')
    setTimeout(() => {
      uni.reLaunch({ url: LOGIN_PAGE })
    }, 500)
    return
  }
  userProfile.value = await getUserProfile()
})
</script>

<template>
  <yx-page title="我的" hero tab>
    <template #right>
      <!-- #ifndef H5 -->
      <view class="p-12rpx" @click="handleScan">
        <wd-icon name="scan" size="46rpx" />
      </view>
      <!-- #endif -->
    </template>
    <view class="flex items-center gap-28rpx px-44rpx pb-24rpx pt-16rpx" @click="handleGoProfile">
      <yx-avatar :src="userInfo.avatar" :name="userInfo.nickname || userInfo.username" :size="134" />
      <view class="min-w-0 flex-1">
        <view class="yx-cut text-42rpx font-bold">
          {{ userInfo.nickname || userInfo.username }}
        </view>
        <view class="yx-muted yx-cut mt-10rpx">
          {{ [team || userProfile?.dept?.name, userProfile?.roles?.map(r => r.name).join('、') || userInfo.username].filter(Boolean).join(' · ') }}
        </view>
      </view>
      <wd-icon name="arrow-right" color="var(--yx-muted)" />
    </view>
    <yx-section>
      <view class="yx-quick">
        <view class="yx-quick-item" @click="sheet?.open('favorites')">
          <yx-icon-tile name="apps" :size="80" />常用应用
        </view>
        <view class="yx-quick-item" @click="sheet?.open('stars')">
          <yx-icon-tile name="star" color="#de8e20" :size="80" />星标联系人
        </view>
        <view class="yx-quick-item" @click="sheet?.open('recent')">
          <yx-icon-tile name="history" color="#8356ed" :size="80" />最近访问
        </view>
      </view>
    </yx-section>
    <yx-section>
      <TenantVisitPicker v-if="canVisit" @confirm="handleTenantConfirm">
        <template #default="{ value }">
          <yx-row title="切换团队" :value="value" link>
            <template #leading>
              <yx-icon-tile name="store" />
            </template>
          </yx-row>
        </template>
      </TenantVisitPicker>
      <yx-row title="账号与安全" :divider="canVisit" link @click="panel = 'security'">
        <template #leading>
          <yx-icon-tile name="safe" color="#119b88" />
        </template>
      </yx-row>
    </yx-section>
    <yx-section>
      <yx-row title="外观与布局" :value="theme.palette.name" link @click="preferences?.open()">
        <template #leading>
          <yx-icon-tile name="layout" color="#8356ed" />
        </template>
      </yx-row>
      <yx-row title="消息提醒" :value="theme.showBadge ? '显示角标' : '不显示角标'" divider link @click="panel = 'badge'">
        <template #leading>
          <yx-icon-tile name="notification" color="#e88a22" />
        </template>
      </yx-row>
      <yx-row title="关于有序" :value="`v${version}`" divider link @click="panel = 'about'">
        <template #leading>
          <yx-icon-tile name="info-circle" />
        </template>
      </yx-row>
    </yx-section>
    <yx-section>
      <view class="yx-exit" @click="panel = 'logout'">
        退出登录
      </view>
    </yx-section>
    <ProfileSheet ref="profile" />
    <yx-sheet :model-value="!!panel" :title="panel ? panelInfo[panel].title : ''" :action="panel ? panelInfo[panel].action : ''" @update:model-value="panel = undefined" @confirm="handleLogout">
      <template v-if="panel === 'badge'">
        <view class="yx-muted px-32rpx py-20rpx text-26rpx">
          关闭角标只隐藏底部数字，不改变消息的已读状态。
        </view>
        <yx-row v-for="(label, i) in ['显示未读角标', '隐藏未读角标']" :key="label" :title="label" :divider="i > 0" @click="setBadge(!i)">
          <template #trailing>
            <wd-icon v-if="theme.showBadge === !i" name="check" size="40rpx" color="var(--yx-accent)" />
          </template>
        </yx-row>
      </template>
      <template v-else-if="panel === 'about'">
        <view class="flex justify-center py-24rpx">
          <yx-logo :size="112" />
        </view>
        <yx-info label="应用名称" :value="appName" />
        <yx-info label="当前版本" :value="version" />
        <yx-row title="应用设置" link @click="handleGoSettings" />
      </template>
      <template v-else-if="panel === 'security'">
        <yx-info label="当前账号" :value="userInfo.username" />
        <yx-info label="上次登录 IP" :value="userProfile?.loginIp" />
        <yx-row v-if="hasAccessByCodes(['system:login-log:query'])" title="登录记录" link @click="loginHistory" />
        <yx-row title="安全设置" link @click="handleGoSecurity" />
      </template>
      <template v-else-if="panel === 'logout'">
        <view class="yx-muted px-32rpx py-28rpx">
          退出后将返回登录页，确定退出当前账号吗？
        </view>
      </template>
    </yx-sheet>
    <WorkspaceSheet ref="sheet" />
    <Preferences ref="preferences" />
  </yx-page>
</template>
