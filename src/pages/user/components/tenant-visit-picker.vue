<script setup lang="ts">
import type { TenantRespVO } from '@/api/system/tenant'
import { getTenantSimpleList } from '@/api/login'
import { useUserStore } from '@/store/user'

const emit = defineEmits<{ confirm: [tenant: TenantRespVO] }>()
const user = useUserStore()
const visible = ref(false)
const loading = ref(false)
const failed = ref(false)
const teams = ref<TenantRespVO[]>([])
const current = computed(() => user.visitTenantId || user.tenantId)
const name = computed(() => teams.value.find(team => team.id === current.value)?.name || '选择团队')
async function load() {
  loading.value = true
  failed.value = false
  try {
    teams.value = await getTenantSimpleList()
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}
function select(team: TenantRespVO) {
  visible.value = false
  emit('confirm', team)
}
onMounted(load)
</script>

<template>
  <view @click="visible = true">
    <slot :value="name" />
  </view>
  <yx-sheet v-model="visible" title="切换团队">
    <view class="yx-muted px-32rpx py-24rpx text-26rpx">
      团队间的成员、常用应用与消息独立显示。切换后会回到工作台。
    </view>
    <yx-state v-if="loading" title="正在加载" loading />
    <yx-state v-else-if="failed" title="加载失败" action="重试" @action="load" />
    <yx-row v-for="(item, i) in teams" :key="item.id" :title="item.name" :divider="i > 0" @click="select(item)">
      <template #trailing>
        <wd-icon v-if="item.id === current" name="check" size="40rpx" color="var(--yx-accent)" />
      </template>
    </yx-row>
  </yx-sheet>
</template>
