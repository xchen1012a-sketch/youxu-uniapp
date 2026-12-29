<script lang="ts" setup>
import { useLoginScan } from '@/hooks/useLoginScan'
import { useTenantVisit } from '@/hooks/useTenantVisit'
import { useUserStore } from '@/store'
import ProfileSheet from '../../user/components/profile-sheet.vue'
import { useTeamName } from '@/hooks/useTeamName'
import TenantVisitPicker from '../../user/components/tenant-visit-picker.vue'

const emit = defineEmits<{ search: [] }>()
const user = useUserStore()
const { canVisit, handleTenantConfirm } = useTenantVisit()
const handleScan = useLoginScan()
function getGreeting() {
  const hour = new Date().getHours()
  return hour < 6 ? '凌晨好' : hour < 10 ? '早上好' : hour < 12 ? '上午好' : hour < 14 ? '中午好' : hour < 18 ? '下午好' : '晚上好'
}
const greeting = ref(getGreeting())
onShow(() => {
  greeting.value = getGreeting()
})
const title = import.meta.env.VITE_APP_TITLE
const team = useTeamName()
const profile = ref<InstanceType<typeof ProfileSheet>>()
const name = computed(() => user.userInfo.nickname || user.userInfo.username || '你好')
function gotoProfile() {
  profile.value?.open()
}
</script>

<template>
  <view class="user-head">
    <view class="user-head__info">
      <view @click="gotoProfile">
        <yx-avatar :name="name" :src="user.userInfo.avatar" :size="92" />
      </view>
      <view class="min-w-0 flex-1">
        <TenantVisitPicker v-if="canVisit" @confirm="handleTenantConfirm">
          <template #default="{ value }">
            <view class="yx-cut text-40rpx font-bold">
              {{ greeting }}，{{ name }}
            </view>
            <view class="yx-muted mt-6rpx flex items-center gap-10rpx text-26rpx">
              <text class="yx-cut">{{ value }}</text>
              <wd-icon name="arrow-down" size="24rpx" />
            </view>
          </template>
        </TenantVisitPicker>
        <view v-else @click="gotoProfile">
          <view class="yx-cut text-40rpx font-bold">
            {{ greeting }}，{{ name }}
          </view>
          <view class="yx-muted yx-cut mt-6rpx text-26rpx">
            {{ team || title }}
          </view>
        </view>
      </view>
      <!-- #ifndef H5 -->
      <view class="p-12rpx" @click="handleScan">
        <wd-icon name="scan" size="48rpx" />
      </view>
      <!-- #endif -->
    </view>
    <ProfileSheet ref="profile" />
    <yx-search trigger filled placeholder="搜索应用" @open="emit('search')" />
  </view>
</template>

<style scoped>
.user-head {
  padding: 34rpx var(--yx-space) 0;
}
.user-head__info {
  display: flex;
  align-items: center;
  gap: 22rpx;
  padding: 0 8rpx 36rpx;
}
</style>
