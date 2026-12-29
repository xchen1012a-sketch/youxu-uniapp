<script lang="ts" setup>
import { getTopPopupModalStyle, getTopPopupStyle } from '@/utils'
import { formatDateRange } from '@/utils/date'

const emit = defineEmits<{ change: [range?: string[]] }>()
const visible = ref(false)
const dates = ref<[number | undefined, number | undefined]>([undefined, undefined])
const applied = ref<[number | undefined, number | undefined]>([undefined, undefined])
function open() {
  dates.value = [...applied.value]
  visible.value = true
}
function submit(reset = false) {
  applied.value = reset ? [undefined, undefined] : [...dates.value]
  visible.value = false
  emit('change', formatDateRange(applied.value))
}
</script>

<template>
  <view class="yx-link px-24rpx" @click="open">
    <wd-icon name="filter" size="32rpx" />{{ applied[0] ? '已筛选' : '时间' }}
  </view>
  <wd-popup v-model="visible" position="top" :custom-style="getTopPopupStyle()" :modal-style="getTopPopupModalStyle()">
    <view class="yx-search-form-container">
      <yx-search-date-range v-model="dates" label="发送时间" />
      <view class="yx-search-form-actions">
        <wd-button class="flex-1" variant="plain" @click="submit(true)">
          重置
        </wd-button>
        <wd-button class="flex-1" type="primary" @click="submit()">
          筛选
        </wd-button>
      </view>
    </view>
  </wd-popup>
</template>
