<script setup lang="ts">
import { getUserProfile, updateUserProfile } from '@/api/system/user/profile'
import { useUserStore } from '@/store/user'
import { useWorkspaceStore } from '@/store/workspace'
import { avatarPresets, defaultAvatar, resolveAvatar } from '@/utils/avatar'
import { uploadFileFromPath } from '@/utils/uploadFile'

const emit = defineEmits<{ saved: [url: string] }>()
const user = useUserStore()
const workspace = useWorkspaceStore()
const visible = ref(false)
const saving = ref(false)
const selected = ref('')
const cropperSrc = ref('')
const cropping = ref(false)
let owner = ''
function open() {
  if (saving.value || !workspace.scope) return
  owner = workspace.scope
  selected.value = user.userInfo.avatar || defaultAvatar
  cropperSrc.value = ''
  visible.value = true
}
watch(() => workspace.scope, () => {
  owner = ''
  visible.value = false
  cropping.value = false
  cropperSrc.value = ''
})
function randomize() {
  const choices = avatarPresets.filter(item => resolveAvatar(selected.value) !== resolveAvatar(item.url))
  selected.value = choices[Math.floor(Math.random() * choices.length)].url
}
function choose() {
  if (saving.value) return
  const scope = owner
  uni.chooseImage({
    count: 1,
    success(res) {
      if (scope !== workspace.scope || !visible.value || !res.tempFilePaths[0]) return
      cropperSrc.value = res.tempFilePaths[0]
      cropping.value = true
    },
  })
}
function crop(event: { tempFilePath: string }) {
  if (owner === workspace.scope && event.tempFilePath) selected.value = event.tempFilePath
}
async function save() {
  if (saving.value || !owner || owner !== workspace.scope) return
  const scope = owner
  const avatar = selected.value
  if (resolveAvatar(avatar) === resolveAvatar(user.userInfo.avatar)) {
    visible.value = false
    return
  }
  saving.value = true
  const preset = avatarPresets.some(item => item.url === avatar)
  let failure = preset ? '资料保存失败，请重试' : '头像上传失败，请重试'
  try {
    const url = preset ? avatar : await uploadFileFromPath(avatar, 'avatar')
    if (scope !== workspace.scope) return
    if (!url) throw new Error('空文件地址')
    failure = '资料保存失败，请重试'
    await updateUserProfile({ avatar: url })
    if (scope !== workspace.scope) return
    failure = '头像已提交，请刷新确认'
    const profile = await getUserProfile()
    if (scope !== workspace.scope || profile.id !== user.userInfo.userId) return
    if (profile.avatar !== url) throw new Error('头像未保存')
    user.setUserAvatar(profile.avatar)
    emit('saved', url)
    visible.value = false
    uni.showToast({ title: '头像修改成功' })
  } catch {
    if (scope === workspace.scope) uni.showToast({ title: failure, icon: 'none' })
  } finally {
    saving.value = false
  }
}
defineExpose({ open })
</script>

<template>
  <yx-sheet v-model="visible" title="更换头像" :z-index="20" :dirty="resolveAvatar(selected) !== resolveAvatar(user.userInfo.avatar)" :loading="saving" action="保存" @confirm="save">
    <view class="flex flex-col items-center py-28rpx">
      <yx-avatar :src="selected" :name="user.userInfo.nickname || user.userInfo.username" :size="164" />
      <view class="yx-link mt-12rpx" @click="choose">
        上传自定义头像
      </view>
    </view>
    <view class="flex items-center justify-between px-36rpx">
      <text class="text-30rpx font-semibold">预设头像</text>
      <view class="yx-link" @click="!saving && randomize()">
        随机选择
      </view>
    </view>
    <view class="flex justify-around px-26rpx py-20rpx">
      <view v-for="item in avatarPresets" :key="item.url" :aria-label="item.name" class="choice" :class="{ active: resolveAvatar(selected) === resolveAvatar(item.url) }" @click="!saving && (selected = item.url)">
        <yx-avatar :src="item.url" :name="item.name" :size="116" />
      </view>
    </view>
  </yx-sheet>
  <wd-img-cropper v-if="cropperSrc" v-model="cropping" custom-style="z-index: 100" :img-src="cropperSrc" @confirm="crop" />
</template>

<style scoped>
.choice {
  padding: 6rpx;
  border-radius: 50%;
  border: 4rpx solid transparent;
}
.active {
  border-color: var(--yx-accent);
}
</style>
