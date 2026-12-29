<script setup lang="ts">
import type { PageState } from '@/utils/view-state'

const props = defineProps<{
  title: string
  state: PageState
  actions?: { name: string, value: string, danger?: boolean }[]
  canDelete?: boolean
  primary?: string
  busy?: boolean
}>()
const emit = defineEmits<{
  back: []
  retry: []
  primary: []
  delete: []
  select: [event: { item: { name: string, value: string } }]
}>()

const menu = computed(() => {
  const actions = props.actions || []
  return props.canDelete ? [...actions, { name: '删除', value: 'delete', danger: true }] : actions
})
function select(event: { item: { name: string, value: string } }) {
  if (props.canDelete && event.item.value === 'delete') emit('delete')
  else emit('select', event)
}
</script>

<template>
  <yx-page :title="title" custom-back @back="emit('back')">
    <template #right>
      <yx-action-menu v-if="state === 'ready' && menu.length" :busy="busy" :actions="menu" @select="select" />
    </template>
    <yx-page-state v-if="state !== 'ready'" :state="state" @retry="emit('retry')" @back="emit('back')" />
    <template v-else>
      <slot />
      <yx-footer v-if="primary">
        <wd-button type="primary" block :disabled="busy" @click="emit('primary')">
          {{ primary }}
        </wd-button>
      </yx-footer>
      <view v-else class="yx-bottom-space" />
    </template>
  </yx-page>
</template>
