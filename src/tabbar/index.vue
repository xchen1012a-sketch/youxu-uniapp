<script setup lang="ts">
/* eslint-disable brace-style */
import type { CustomTabBarItem } from './types'
import { useInboxStore } from '@/store/inbox'
import { useThemeStore } from '@/store/theme'
import { customTabbarEnable, needHideNativeTabbar, tabbarCacheEnable } from './config'
import { tabbarList, tabbarStore } from './store'

// #ifdef MP-WEIXIN
// 将自定义节点设置成虚拟的（去掉自定义组件包裹层），更加接近Vue组件的表现，能更好的使用flex属性
defineOptions({
  virtualHost: true,
})
// #endif

/** 切换 tabbar，跳转失败时恢复高亮 */
function handleClick(index: number) {
  const item = tabbarList[index]
  if (!item || !tabbarStore.isTabbarItemVisible(index)) {
    return
  }
  // 当前高亮和真实页面都已经是目标 tab 时，不重复跳转
  if (index === tabbarStore.curIdx && tabbarStore.isCurrentRouteTabbarItem(index)) {
    return
  }
  const url = item.pagePath
  const prevIdx = tabbarStore.curIdx
  const syncTabbarAfterNavigation = () => {
    tabbarStore.syncCurIdxByCurrentPageAsync()
  }
  const restoreTabbarWhenNavigationFailed = () => {
    tabbarStore.setCurIdx(prevIdx)
  }
  tabbarStore.setCurIdx(index)
  if (tabbarCacheEnable) {
    uni.switchTab({
      url,
      success: syncTabbarAfterNavigation,
      fail: restoreTabbarWhenNavigationFailed,
    })
  }
  else {
    uni.navigateTo({
      url,
      success: syncTabbarAfterNavigation,
      fail: restoreTabbarWhenNavigationFailed,
    })
  }
}
// #ifndef MP-WEIXIN || MP-ALIPAY
/** 因为有了 custom:true， 微信里面不需要多余的hide操作 */
onLoad(() => {
  // 解决原生 tabBar 未隐藏导致有2个 tabBar 的问题
  needHideNativeTabbar
  && uni.hideTabBar({
    fail(err) {
      console.log('hideTabBar fail: ', err)
    },
    success(res) {
      // console.log('hideTabBar success: ', res)
    },
  })
})
// #endif

// #ifdef MP-ALIPAY
onMounted(() => {
  // 解决支付宝自定义tabbar 未隐藏导致有2个 tabBar 的问题; 注意支付宝很特别，需要在 onMounted 钩子调用
  customTabbarEnable // 另外，支付宝里面，只要是 customTabbar 都需要隐藏
  && uni.hideTabBar({
    fail(err) {
      console.log('hideTabBar fail: ', err)
    },
    success(res) {
      // console.log('hideTabBar success: ', res)
    },
  })
})
// #endif
const inbox = useInboxStore()
const theme = useThemeStore()
const activeColor = 'var(--yx-accent)'
const inactiveColor = 'var(--yx-text)'
const items = computed(() => tabbarList.map(item => item.pagePath.replace(/^\//, '') === 'pages/message/index'
  ? { ...item, badge: theme.showBadge ? inbox.unread : 0 }
  : item))
/** 获取 tabbar 项的文字颜色 */
function getColorByIndex(index: number) {
  return tabbarStore.curIdx === index ? activeColor : inactiveColor
}

/** 获取 tabbar 项的图片，未配置高亮图片时用普通图片 */
function getImageByIndex(index: number, item: CustomTabBarItem) {
  if (!item.iconActive) {
    console.warn('image 模式下，需要配置 iconActive (高亮时的图片），否则无法切换高亮图片')
    return item.icon
  }
  return tabbarStore.curIdx === index ? item.iconActive : item.icon
}
</script>

<template>
  <view v-if="customTabbarEnable" class="h-56px pb-safe">
    <view class="border-and-fixed" @touchmove.stop.prevent>
      <view class="h-56px flex items-center">
        <template v-for="(item, index) in items" :key="index">
          <view
            v-if="tabbarStore.isTabbarItemVisible(index)"
            class="flex flex-1 flex-col items-center justify-center"
            :style="{ color: getColorByIndex(index) }"
            @click="handleClick(index)"
          >
            <view class="relative px-3 text-center">
              <template v-if="item.iconType === 'uiLib'">
                <wd-icon :name="item.icon" size="20" />
              </template>
              <template v-if="item.iconType === 'unocss' || item.iconType === 'iconfont'">
                <view :class="item.icon" class="text-23px" />
              </template>
              <template v-if="item.iconType === 'image'">
                <image :src="getImageByIndex(index, item)" mode="scaleToFill" class="h-20px w-20px" />
              </template>
              <view class="mt-3px text-11px">
                {{ item.text }}
              </view>
              <!-- 角标显示 -->
              <view v-if="item.badge">
                <template v-if="item.badge === 'dot'">
                  <view class="absolute right-0 top-0 h-2 w-2 rounded-full bg-#f56c6c" />
                </template>
                <template v-else>
                  <view class="absolute box-border h-17px min-w-17px center rounded-full bg-#fa5967 px-1 text-10px text-white -right-1 -top-1">
                    {{ item.badge > 99 ? '99+' : item.badge }}
                  </view>
                </template>
              </view>
            </view>
          </view>
        </template>
      </view>

      <view class="pb-safe" />
    </view>
  </view>
</template>

<style scoped lang="scss">
.border-and-fixed {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  // 在内容上方、底部弹窗及遮罩下方。
  z-index: 3;

  background: var(--yx-surface);
  border-top: 1px solid var(--yx-line);
  box-sizing: border-box;
}
</style>
