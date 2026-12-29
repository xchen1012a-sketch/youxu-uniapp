<script setup lang="ts">
import type { PageState } from '@/utils/view-state'
import { discardGuard } from '@/utils/discard'

const props = withDefaults(defineProps<{
  title: string
  state?: PageState
  busy?: boolean
  disabled?: boolean
  dirty?: boolean
  action?: string
}>(), { state: 'ready', action: '保存' })
const emit = defineEmits<{ back: [], retry: [], submit: [] }>()
const canLeave = discardGuard()
async function back() {
  if (!props.busy && await canLeave(props.dirty) && !props.busy) emit('back')
}
</script>

<template>
  <yx-page :title="title" custom-back @back="back">
    <yx-page-state v-if="state !== 'ready'" :state="state" @retry="emit('retry')" @back="emit('back')" />
    <template v-else>
      <slot />
      <yx-footer>
        <wd-button type="primary" block :disabled="disabled || busy" :loading="busy" @click="!busy && !disabled && emit('submit')">
          {{ busy ? '保存中…' : action }}
        </wd-button>
      </yx-footer>
    </template>
  </yx-page>
</template>
