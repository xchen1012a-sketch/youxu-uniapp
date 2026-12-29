<script lang="ts" setup>
import type { OAuth2AccessTokenPageReqVO, OAuth2AccessTokenRespVO } from '@/api/system/oauth2/token'
import { hasFilter } from '@/utils/view-state'
import { usePagedList } from '@/hooks/usePagedList'

import { ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { deleteOAuth2Token, getOAuth2TokenPage } from '@/api/system/oauth2/token'
import { useAccess } from '@/hooks/useAccess'
import { DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'

import TokenSearchForm from './token-search-form.vue'

const { hasAccessByCodes } = useAccess()
const toast = useToast()
const dialog = useDialog()
const searchBar = ref<InstanceType<typeof TokenSearchForm>>()
const queryParams = ref<OAuth2AccessTokenPageReqVO>({})

const { list, total: recordTotal, forbidden, pagingRef, queryList, reload: handleRefresh } = usePagedList<OAuth2AccessTokenRespVO>(
  page => getOAuth2TokenPage({ ...queryParams.value, ...page }),
)

/** 搜索列表 */
function handleQuery(data?: OAuth2AccessTokenPageReqVO) {
  queryParams.value = { ...data }
  handleRefresh()
}

/** 重置搜索条件 */
function handleReset() {
  handleQuery()
}

/** 强制退出用户 */
async function handleDelete(item: OAuth2AccessTokenRespVO) {
  try {
    await dialog.confirm({
      title: '提示',
      msg: '是否要强制退出用户？',
    })
  } catch {
    return
  }
  // 发起强退
  await deleteOAuth2Token(item.accessToken)
  toast.success('强退成功')
  // 刷新列表
  handleRefresh()
}
</script>

<template>
  <view class="h-full min-h-0 flex flex-col">
    <!-- 搜索 -->
    <TokenSearchForm ref="searchBar" @search="handleQuery" @reset="handleReset" />

    <!-- 令牌列表 -->
    <z-paging
      ref="pagingRef"
      v-model="list"
      :fixed="false"
      class="min-h-0 flex-1"
      :default-page-size="10"
      :refresher-enabled="true"
      :inside-more="true"
      :loading-more-default-as-loading="true"
      @query="queryList"
    >
      <template #empty="{ isLoadFailed }">
        <yx-list-empty
          icon="lock" :filtered="hasFilter(queryParams)" :failed="isLoadFailed" :forbidden="forbidden"
          @retry="handleRefresh" @reset="searchBar?.reset()"
        />
      </template>
      <template v-if="list.length">
        <view class="yx-muted px-44rpx pt-36rpx text-26rpx">
          共 {{ recordTotal }} 项
        </view>
        <yx-section>
          <yx-record-row v-for="(item, index) in list" :key="item.accessToken" :divider="index > 0" icon="lock" color="#8356ed" :title="String(item.userId || '—')" :note="[item.clientId].filter(Boolean).join(' · ')">
            <view class="p-24rpx">
              <view class="mb-16rpx flex items-center justify-between">
                <view class="yx-ink text-28rpx font-semibold">
                  用户编号: {{ item.userId }}
                </view>
                <dict-tag :type="DICT_TYPE.USER_TYPE" :value="item.userType" />
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx shrink-0">访问令牌：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.accessToken }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">刷新令牌：</text>
                <text class="min-w-0 flex-1 truncate">{{ item.refreshToken }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">客户端编号：</text>
                <text>{{ item.clientId }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">过期时间：</text>
                <text>{{ formatDateTime(item.expiresTime) }}</text>
              </view>
              <view class="yx-muted mb-12rpx flex items-center text-28rpx">
                <text class="yx-secondary mr-8rpx">创建时间：</text>
                <text>{{ formatDateTime(item.createTime) }}</text>
              </view>
              <!-- 删除按钮 -->
              <view
                v-if="hasAccessByCodes(['system:oauth2-token:delete'])"
                class="flex justify-end -mt-8"
              >
                <wd-button size="small" type="danger" @click="handleDelete(item)">
                  强退
                </wd-button>
              </view>
            </view>
          </yx-record-row>
        </yx-section>
      </template>
    </z-paging>
  </view>
</template>
