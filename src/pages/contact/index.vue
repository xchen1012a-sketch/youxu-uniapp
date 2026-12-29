<script setup lang="ts">
import type { DeptSimpleRespVO } from '@/api/system/dept'
import type { UserSimpleRespVO } from '@/api/system/user'
import { getSimpleDeptList } from '@/api/system/dept'
import { getSimpleUserList } from '@/api/system/user'
import { useAccess } from '@/hooks/useAccess'
import { useWorkspaceStore } from '@/store/workspace'
import WorkspaceSheet from '../index/components/workspace-sheet.vue'
import { currentKeys } from '@/utils/workspace'
import { useTeamName } from '@/hooks/useTeamName'
import MemberSheet from './components/member-sheet.vue'

definePage({ style: { navigationStyle: 'custom', navigationBarTitleText: '通讯录 - 有序工作台' } })
const workspace = useWorkspaceStore()
const { hasAccessByCodes } = useAccess()
const canCreate = computed(() => hasAccessByCodes(['system:user:create']))
function createUser() {
  if (canCreate.value) uni.navigateTo({ url: '/pages-system/user/form/index' })
}
const loading = ref(true)
const failed = ref(false)
const departments = ref<DeptSimpleRespVO[]>([])
const people = ref<UserSimpleRespVO[]>([])
const team = useTeamName()
const member = ref<InstanceType<typeof MemberSheet>>()
const sheet = ref<InstanceType<typeof WorkspaceSheet>>()
const deptChildren = computed(() => departments.value.filter(d => !d.parentId))
const peopleMap = computed(() => new Map(people.value.map(p => [p.id, p])))
const stars = computed(() => currentKeys(workspace.stars, Array.from(peopleMap.value.keys())))
const starred = computed(() => stars.value.map(id => peopleMap.value.get(id)!))

// 同一个成员计入所有上级部门。异常环形数据也必须可退出。
const counts = computed(() => {
  const parents = new Map(departments.value.map(d => [d.id, d.parentId]))
  const result = new Map<number, number>()
  for (const person of people.value) {
    const seen = new Set<number>()
    let id = person.deptId
    while (id && !seen.has(id)) {
      seen.add(id)
      result.set(id, (result.get(id) || 0) + 1)
      id = parents.get(id)
    }
  }
  return result
})

function open(person: UserSimpleRespVO) {
  uni.navigateTo({ url: `/pages/contact/detail?id=${person.id}` })
}
let version = 0
async function load() {
  const current = ++version
  const scope = workspace.scope
  failed.value = false
  loading.value = !people.value.length
  try {
    const [deps, members] = await Promise.all([getSimpleDeptList(), getSimpleUserList()])
    if (current !== version || scope !== workspace.scope) return
    const names = new Map(deps.map(d => [d.id, d.name]))
    departments.value = deps
    people.value = members.map(p => ({ ...p, deptName: p.deptName || names.get(p.deptId || 0) }))
  } catch {
    if (current === version) failed.value = true
  } finally {
    if (current === version) loading.value = false
  }
}
watch(() => workspace.scope, () => {
  version++
  people.value = []
  departments.value = []
  member.value?.close()
})
onShow(() => {
  load()
})
onUnload(() => {
  version++
})
</script>

<template>
  <yx-page title="通讯录" tab>
    <template #right>
      <view class="yx-link" :aria-disabled="loading || failed" @click="!loading && !failed && member?.open()">
        全部成员
      </view>
    </template>
    <view class="yx-tools">
      <yx-search trigger :disabled="loading || failed" placeholder="搜索姓名、部门或岗位" @open="member?.open(0, true)" />
    </view>
    <yx-state v-if="loading" loading title="正在加载通讯录" />
    <yx-state v-else-if="failed" title="通讯录加载失败" action="重新加载" @action="load" />
    <yx-state
      v-else-if="!people.length" title="团队还没有成员" message="新增用户后，这里会同步显示"
      icon="user-group" :action="canCreate ? '新增用户' : ''" @action="createUser"
    />
    <template v-else>
      <yx-section title="星标联系人">
        <template #action>
          <view class="yx-link" @click="sheet?.open('stars', '', people)">
            管理
          </view>
        </template>
        <view class="yx-quick">
          <view v-for="person in starred" :key="person.id" class="star" @click="open(person)">
            <yx-avatar :src="person.avatar" :name="person.nickname" />
            <text class="yx-cut yx-tile-label">{{ person.nickname }}</text>
          </view>
          <view v-if="starred.length < 4" class="star" @click="sheet?.open('stars', '', people)">
            <view class="add">
              <wd-icon name="plus" size="42rpx" />
            </view>
            <text class="yx-muted text-26rpx">添加</text>
          </view>
        </view>
      </yx-section>
      <yx-section title="组织架构">
        <template #action>
          <text class="yx-muted text-26rpx">{{ team }}</text>
        </template>
        <yx-row title="全部成员" link :value="`${people.length} 人`" @click="member?.open()">
          <template #leading>
            <yx-icon-tile name="user-group" />
          </template>
        </yx-row>
        <yx-row v-for="(dept, i) in deptChildren" :key="dept.id" :title="dept.name" link divider :value="`${counts.get(dept.id) || 0} 人`" @click="member?.open(dept.id)">
          <template #leading>
            <yx-icon-tile name="organization" :color="['#8356ed', '#119b88', '#e88a22', '#3378f6'][i % 4]" />
          </template>
        </yx-row>
      </yx-section>
    </template>
    <WorkspaceSheet ref="sheet" />
    <MemberSheet ref="member" :people="people" :departments="departments" />
  </yx-page>
</template>

<style scoped>
.star {
  width: 25%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
}
.add {
  width: 84rpx;
  height: 84rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--yx-accent);
  background: var(--yx-tint);
}
</style>
