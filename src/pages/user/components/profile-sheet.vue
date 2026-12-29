<script setup lang="ts">
import type { UserProfileRespVO } from '@/api/system/user/profile'
import { getUserProfile, updateUserProfile } from '@/api/system/user/profile'
import { discardGuard } from '@/utils/discard'
import { useTeamName } from '@/hooks/useTeamName'
import { useUserStore } from '@/store/user'
import { useWorkspaceStore } from '@/store/workspace'
import AvatarPicker from './avatar-picker.vue'

const user = useUserStore()
const workspace = useWorkspaceStore()
const team = useTeamName()
const picker = ref<InstanceType<typeof AvatarPicker>>()
const visible = ref(false)
const saving = ref(false)
const profile = ref<UserProfileRespVO>()
const nickname = ref('')
const dirty = computed(() => nickname.value.trim() !== user.userInfo.nickname)
const profileFailed = ref(false)
let version = 0
const canLeave = discardGuard()
watch(() => workspace.scope, () => {
  visible.value = false
  profile.value = undefined
})
function open() {
  nickname.value = user.userInfo.nickname
  visible.value = true
  void refresh()
}
async function refresh() {
  const scope = workspace.scope
  const request = ++version
  const previousAvatar = user.userInfo.avatar
  profileFailed.value = false
  profile.value = undefined
  try {
    const data = await getUserProfile()
    if (request !== version || !visible.value || scope !== workspace.scope) return
    if (data.id !== user.userInfo.userId) return
    profile.value = data
    if (previousAvatar === user.userInfo.avatar) user.setUserAvatar(data.avatar || '')
  } catch {
    if (request === version && scope === workspace.scope) profileFailed.value = true
  }
}
async function save() {
  if (saving.value) return
  const value = nickname.value.trim()
  if (!value) {
    uni.showToast({ title: '请填写显示名称', icon: 'none' })
    return
  }
  const scope = workspace.scope
  saving.value = true
  try {
    if (value !== user.userInfo.nickname) await updateUserProfile({ nickname: value })
    if (scope !== workspace.scope) return
    user.userInfo.nickname = value
    visible.value = false
    uni.showToast({ title: '已保存' })
  } finally {
    saving.value = false
  }
}
async function more() {
  if (saving.value || !await canLeave(dirty.value)) return
  visible.value = false
  uni.navigateTo({ url: '/pages-core/user/profile/index' })
}
defineExpose({ open })
</script>

<template>
  <yx-sheet v-model="visible" title="个人资料" action="保存" :loading="saving" :dirty="dirty" @confirm="save">
    <yx-row :title="user.userInfo.nickname || user.userInfo.username" strong link @click="more">
      <template #leading>
        <view @click.stop="picker?.open()">
          <yx-avatar :src="user.userInfo.avatar" :name="user.userInfo.nickname || user.userInfo.username" :size="88" />
        </view>
      </template>
      <template #trailing>
        <view class="yx-link" @click.stop="picker?.open()">
          更换头像
        </view>
      </template>
    </yx-row>
    <view class="px-32rpx py-24rpx">
      <view class="yx-muted mb-14rpx text-26rpx">
        显示名称
      </view>
      <input v-model="nickname" :disabled="saving" aria-label="显示名称" class="h-88rpx rounded-24rpx bg-[var(--yx-bg)] px-24rpx" :maxlength="30" confirm-type="done" @confirm="save">
    </view>
    <yx-info v-if="team" label="当前团队" :value="team" />
    <yx-info v-if="profileFailed" label="角色" link @click="refresh">
      <text class="yx-action">加载失败，点击重试</text>
    </yx-info>
    <yx-info v-else label="角色" :value="profile ? profile.roles?.map(r => r.name).join('、') : '加载中…'" />
    <yx-info label="账号" :value="user.userInfo.username" />
  </yx-sheet>
  <AvatarPicker ref="picker" />
</template>
