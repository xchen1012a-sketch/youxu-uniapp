<script setup lang="ts">
import type { DeptSimpleRespVO } from '@/api/system/dept'
import type { UserRespVO, UserSimpleRespVO } from '@/api/system/user'
import { getSimpleDeptList } from '@/api/system/dept'
import { getSimpleUserList, getUser } from '@/api/system/user'
import { useAccess } from '@/hooks/useAccess'
import { useTeamName } from '@/hooks/useTeamName'
import { useWorkspaceStore } from '@/store/workspace'
import { currentKeys } from '@/utils/workspace'
import { parseId } from '@/utils/id'
import MemberSheet from './components/member-sheet.vue'
import WorkspaceSheet from '../index/components/workspace-sheet.vue'

const props = defineProps<{ id?: string }>()
definePage({ style: { navigationStyle: 'custom', navigationBarTitleText: '联系人资料 - 有序工作台' } })
const workspace = useWorkspaceStore()
const team = useTeamName()
const { hasAccessByCodes } = useAccess()
const canReadContact = computed(() => hasAccessByCodes(['system:user:query']))
const people = ref<UserSimpleRespVO[]>([])
const departments = ref<DeptSimpleRespVO[]>([])
const directory = ref<InstanceType<typeof MemberSheet>>()
const picker = ref<InstanceType<typeof WorkspaceSheet>>()
const person = ref<UserSimpleRespVO>()
const detail = ref<UserRespVO | null>()
const loading = ref(true)
const failed = ref(false)
const keys = computed(() => currentKeys(workspace.stars, people.value.map(p => p.id)))
const starred = computed(() => !!person.value && keys.value.includes(person.value.id))
const phone = computed(() => detail.value?.mobile?.replace(/^(\d{3})\d{4}(\d{4})$/, '$1 **** $2'))
function toggle() {
  if (!person.value) return
  if (!starred.value && keys.value.length >= 4) {
    picker.value?.open('stars', '', people.value)
    return
  }
  const id = person.value.id
  void workspace.save({ stars: starred.value ? keys.value.filter(k => k !== id) : [...keys.value, id] }, starred.value ? '已取消星标' : '已添加到星标联系人')
}
let version = 0
async function load() {
  const request = ++version
  const id = parseId(props.id)
  loading.value = true
  failed.value = false
  try {
    if (!id) return
    const [members, deps, full] = await Promise.all([getSimpleUserList(), getSimpleDeptList(), canReadContact.value ? getUser(id) : null])
    if (version !== request) return
    const names = new Map(deps.map(d => [d.id, d.name]))
    departments.value = deps
    people.value = members.map(p => ({ ...p, deptName: p.deptName || names.get(p.deptId || 0) }))
    detail.value = full
    person.value = people.value.find(p => p.id === id) || full || undefined
  } catch {
    if (version === request) failed.value = true
  } finally {
    if (version === request) loading.value = false
  }
}
watch(() => workspace.scope, () => {
  version++
  person.value = undefined
  detail.value = null
  directory.value?.close()
})
onMounted(load)
onUnmounted(() => {
  version++
})
function call() {
  if (detail.value?.mobile) uni.makePhoneCall({ phoneNumber: detail.value.mobile })
}
function copy() {
  if (detail.value?.email) {
    uni.setClipboardData({
      data: detail.value.email,
      showToast: false,
      success: () => uni.showToast({ title: '邮箱已复制', icon: 'none' }),
      fail: () => uni.showToast({ title: '复制失败，请重试', icon: 'none' }),
    })
  }
}
</script>

<template>
  <yx-page title="联系人资料" back-url="/pages/contact/index">
    <template #right>
      <view v-if="person && !loading && !failed" class="min-h-76rpx flex items-center px-32rpx" role="button" :aria-label="starred ? '取消星标' : '设为星标联系人'" @click="toggle">
        <wd-icon name="star" size="46rpx" :color="starred ? '#ed9719' : 'var(--yx-text)'" />
      </view>
    </template>
    <yx-state v-if="loading" loading title="正在加载" />
    <yx-state v-else-if="failed || !person" :title="failed ? '加载失败' : '成员不存在'" action="重新加载" @action="load" />
    <template v-else>
      <yx-section>
        <view class="flex flex-col items-center gap-16rpx py-54rpx">
          <yx-avatar :src="person.avatar" :name="person.nickname" :size="154" />
          <text class="mt-10rpx text-44rpx font-bold">{{ person.nickname }}</text>
          <text class="yx-muted">{{ [person.deptName || '未分配部门', ...(person.postNames || [])].join(' · ') }}</text>
          <text v-if="team" class="yx-muted text-26rpx">{{ team }}</text>
        </view>
      </yx-section>
      <yx-section v-if="canReadContact && detail" title="联系方式">
        <yx-row title="手机号" :value="phone || '未填写'" :disabled="!detail?.mobile" :link="!!detail?.mobile" aria-label="拨打电话" @click="call">
          <template #leading>
            <yx-icon-tile name="phone" color="#119b88" />
          </template>
        </yx-row>
        <yx-row title="邮箱" :value="detail?.email || '未填写'" wrap-value :disabled="!detail?.email" :link="!!detail?.email" aria-label="复制邮箱" divider @click="copy">
          <template #leading>
            <yx-icon-tile name="email" />
          </template>
        </yx-row>
      </yx-section>
      <yx-section title="组织信息">
        <yx-row title="所属部门" :value="person.deptName || '未分配部门'" :link="!!person.deptId" @click="person.deptId && directory?.open(person.deptId)">
          <template #leading>
            <yx-icon-tile name="organization" color="#8356ed" />
          </template>
        </yx-row>
      </yx-section>
      <yx-footer>
        <wd-button block type="primary" @click="toggle">
          {{ starred ? '取消星标' : '设为星标联系人' }}
        </wd-button>
      </yx-footer>
    </template>
    <MemberSheet ref="directory" :people="people" :departments="departments" />
    <WorkspaceSheet ref="picker" />
  </yx-page>
</template>
