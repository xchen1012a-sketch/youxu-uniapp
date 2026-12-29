<!-- 账号安全页 -->
<script lang="ts" setup>
import { features } from '@/config/features'
import { onShow } from '@dcloudio/uni-app'
import { ref } from 'vue'

import { isH5, isMpWeixin } from '@uni-helper/uni-env'
import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import {
  bindSocialUser,
  getBindSocialUserList,
  unbindSocialUser,
} from '@/api/system/social/user'
import { useUserStore } from '@/store/user'
import { navigateBackPlus } from '@/utils'
import { SystemUserSocialTypeEnum } from '@/utils/constants'
import { startH5SocialAuth } from '@/utils/social'

import PasswordForm from './components/password-form.vue'

/** 已绑定的社交用户，接口只返回精简字段 */
type BindSocialUser = Awaited<ReturnType<typeof getBindSocialUserList>>[number]

definePage({
  style: {
    navigationBarTitleText: '账号安全 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const toast = useToast()
const dialog = useDialog()
const showPasswordPopup = ref(false)
const socialUserList = ref<BindSocialUser[]>([]) // 当前用户的三方绑定列表
const socialFailed = ref(false)
const socialLoading = ref(false) // 三方绑定列表加载状态
const bindingType = ref<number>()
const unbindingType = ref<number>()
const isWechatBrowser = isH5 && typeof navigator !== 'undefined' && /MicroMessenger/i.test(navigator.userAgent)

interface SocialPlatform {
  type: number
  title: string
  icon: string
  color: string
}

const socialPlatforms: SocialPlatform[] = [
  {
    type: SystemUserSocialTypeEnum.DINGTALK.type,
    title: '钉钉',
    icon: 'desktop',
    color: '#1677ff',
  },
  {
    type: SystemUserSocialTypeEnum.WECHAT_ENTERPRISE.type,
    title: '企业微信',
    icon: 'message',
    color: '#07c160',
  },
  {
    type: SystemUserSocialTypeEnum.WECHAT_MP.type,
    title: '微信公众号',
    icon: 'message',
    color: '#07c160',
  },
  {
    type: SystemUserSocialTypeEnum.WECHAT_MINI_PROGRAM.type,
    title: '微信小程序',
    icon: 'message',
    color: '#07c160',
  },
]

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages/user/index')
}

/** 打开修改密码弹窗 */
function handleChangePassword() {
  showPasswordPopup.value = true
}

/** 获取指定类型的三方绑定 */
function getBindSocialUser(type: number) {
  return socialUserList.value.find(item => item.type === type)
}

/** 获取三方绑定状态文案 */
function getSocialStatus(type: number) {
  if (socialLoading.value) {
    return '加载中'
  }
  if (bindingType.value === type) {
    return '绑定中'
  }
  if (unbindingType.value === type) {
    return '解绑中'
  }
  return getBindSocialUser(type) ? '已绑定' : '未绑定'
}

/** 加载当前用户的三方绑定 */
async function loadSocialUsers() {
  if (socialLoading.value) return
  socialLoading.value = true
  socialFailed.value = false
  try {
    socialUserList.value = await getBindSocialUserList()
  } catch {
    socialFailed.value = true
  } finally {
    socialLoading.value = false
  }
}

/** 点击三方绑定项 */
async function handleSocialUser(item: SocialPlatform) {
  if (socialLoading.value || bindingType.value || unbindingType.value) {
    return
  }
  const socialUser = getBindSocialUser(item.type)
  if (socialUser) {
    await handleUnbind(item, socialUser)
    return
  }
  await handleBind(item)
}

/** 发起三方绑定 */
async function handleBind(item: SocialPlatform) {
  if (item.type === SystemUserSocialTypeEnum.WECHAT_MINI_PROGRAM.type) {
    if (!isMpWeixin) {
      toast.info('请在微信小程序中完成绑定')
      return
    }
    await handleBindWechatMiniProgram(item.type)
    return
  }
  if (!isH5) {
    toast.info(`请在 H5 端完成${item.title}绑定`)
    return
  }
  if (item.type === SystemUserSocialTypeEnum.WECHAT_MP.type && !isWechatBrowser) {
    toast.info('请在微信内置浏览器中完成公众号绑定')
    return
  }

  bindingType.value = item.type
  try {
    const started = await startH5SocialAuth({
      purpose: 'bind',
      socialType: item.type,
      tenantId: useUserStore().tenantId || undefined,
      redirect: '/pages-core/user/security/index',
    })
    if (!started) {
      toast.error('三方授权地址无效，请检查客户端配置')
    }
  } finally {
    bindingType.value = undefined
  }
}

/** 绑定微信小程序 */
async function handleBindWechatMiniProgram(type: number) {
  bindingType.value = type
  try {
    let loginResult: UniApp.LoginRes
    try {
      loginResult = await uni.login({ provider: 'weixin' })
    } catch (error) {
      console.error('获取微信登录凭证失败:', error)
      toast.error((error as Record<string, any>)?.errMsg || '获取微信登录凭证失败')
      return
    }
    if (!loginResult.code) {
      toast.error('未获取到微信登录凭证')
      return
    }
    await bindSocialUser({ type, code: loginResult.code, state: 'default' })
    toast.success('绑定成功')
    await loadSocialUsers()
  } finally {
    bindingType.value = undefined
  }
}

/** 解除三方绑定 */
async function handleUnbind(item: SocialPlatform, socialUser: BindSocialUser) {
  try {
    await dialog.confirm({
      title: '解除绑定',
      msg: `确定要解除${item.title}绑定吗？`,
    })
  } catch {
    return
  }

  unbindingType.value = item.type
  try {
    await unbindSocialUser({ type: item.type, openid: socialUser.openid })
    toast.success('解绑成功')
    await loadSocialUsers()
  } finally {
    unbindingType.value = undefined
  }
}

/** 页面显示时刷新三方绑定 */
onShow(() => {
  if (features.social) void loadSocialUsers()
})
</script>

<template>
  <yx-page title="账号安全" custom-back @back="handleBack">
    <!-- 安全设置区域 -->
    <yx-section title="登录与验证">
      <yx-row title="修改密码" link @click="handleChangePassword">
        <template #leading>
          <yx-icon-tile name="lock" />
        </template>
      </yx-row>
    </yx-section>

    <!-- 第三方绑定区域 -->
    <yx-section v-if="features.social" title="第三方账号">
      <yx-state v-if="socialFailed" title="绑定状态加载失败" action="重新加载" compact @action="loadSocialUsers" />
      <template v-else>
        <yx-row
          v-for="(item, index) in socialPlatforms" :key="item.type" :title="item.title"
          :divider="index > 0" :link="!socialLoading" :disabled="socialLoading || !!bindingType || !!unbindingType"
          :value="getSocialStatus(item.type)" @click="handleSocialUser(item)"
        >
          <template #leading>
            <yx-icon-tile :name="item.icon" :color="item.color" />
          </template>
        </yx-row>
      </template>
    </yx-section>

    <!-- 修改密码弹窗 -->
    <PasswordForm v-model="showPasswordPopup" />
  </yx-page>
</template>
