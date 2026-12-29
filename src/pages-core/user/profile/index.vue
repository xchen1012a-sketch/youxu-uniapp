<!-- 个人资料页 -->
<script lang="ts" setup>
import type { UserProfileRespVO } from '@/api/system/user/profile'

import { onMounted, ref } from 'vue'

import AvatarPicker from '@/pages/user/components/avatar-picker.vue'

import { getUserProfile } from '@/api/system/user/profile'
import { usePageRead } from '@/hooks/usePageRead'
import { getDictLabel } from '@/hooks/useDict'
import { useUserStore } from '@/store/user'
import { navigateBackPlus } from '@/utils'
import { DICT_TYPE } from '@/utils/constants'

import Form from './components/form.vue'

definePage({
  style: {
    navigationBarTitleText: '个人资料 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const picker = ref<InstanceType<typeof AvatarPicker>>()
const userStore = useUserStore()
const { loadState, readPage } = usePageRead()
const userProfile = ref<UserProfileRespVO | null>(null)

// 编辑弹窗相关
const formVisible = ref(false)
const formType = ref<'nickname' | 'sex' | 'mobile' | 'email'>('nickname')
const formValue = ref<string | number>('')

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages/user/index')
}

/** 加载用户信息 */
function loadUserProfile() {
  return readPage(async () => {
    const profile = await getUserProfile()
    if (!profile || profile.id !== userStore.userInfo.userId) return false
    userProfile.value = profile
    userStore.userInfo.nickname = profile.nickname
    userStore.setUserAvatar(profile.avatar || '')
    return true
  })
}

function syncAvatar(url: string) {
  if (userProfile.value?.id === userStore.userInfo.userId) userProfile.value.avatar = url
}

/** 编辑字段 */
function handleEdit(field: 'nickname' | 'sex' | 'mobile' | 'email') {
  formType.value = field
  formValue.value = userProfile.value?.[field] ?? (field === 'sex' ? 1 : '')
  formVisible.value = true
}

/** 初始化 */
onMounted(loadUserProfile)
</script>

<template>
  <yx-page title="个人资料" custom-back @back="handleBack">
    <yx-page-state v-if="loadState !== 'ready'" :state="loadState" @retry="loadUserProfile" @back="handleBack" />
    <template v-else-if="userProfile">
      <yx-section title="个人信息">
        <yx-row title="头像" link @click="picker?.open()">
          <template #trailing>
            <yx-avatar :src="userStore.userInfo.avatar" :name="userStore.userInfo.nickname || userStore.userInfo.username" :size="84" />
          </template>
        </yx-row>
        <yx-row title="昵称" :value="userProfile.nickname || '未填写'" divider link @click="handleEdit('nickname')" />
        <yx-row title="性别" :value="getDictLabel(DICT_TYPE.SYSTEM_USER_SEX, userProfile.sex) || '未填写'" divider link @click="handleEdit('sex')" />
        <yx-row title="手机" :value="userProfile.mobile || '未填写'" divider link @click="handleEdit('mobile')" />
        <yx-row title="邮箱" :value="userProfile.email || '未填写'" wrap-value divider link @click="handleEdit('email')" />
      </yx-section>
      <yx-section title="组织信息">
        <yx-info label="部门" :value="userProfile.dept?.name" />
        <yx-info label="岗位" :value="userProfile.posts?.map(p => p.name).join('、')" />
        <yx-info label="角色" :value="userProfile.roles?.map(r => r.name).join('、')" />
      </yx-section>
    </template>

    <AvatarPicker ref="picker" @saved="syncAvatar" />
    <!-- 编辑弹窗 -->
    <Form
      v-model="formVisible"
      :field="formType"
      :value="formValue"
      @success="loadUserProfile"
    />
  </yx-page>
</template>
