<!-- 用户详情页 -->
<script lang="ts" setup>
import type { UserRespVO } from '@/api/system/user'
import { usePageRead } from '@/hooks/usePageRead'

import { onUnload } from '@dcloudio/uni-app'
import { computed, onMounted, ref } from 'vue'

import { useDialog } from '@wot-ui/ui/components/wd-dialog'
import { useToast } from '@wot-ui/ui/components/wd-toast'

import { deleteUser, getUser, updateUserStatus } from '@/api/system/user'
import { useAccess } from '@/hooks/useAccess'
import { delay, navigateBackPlus } from '@/utils'
import { CommonStatusEnum, DICT_TYPE } from '@/utils/constants'
import { formatDateTime } from '@/utils/date'
import { parseId } from '@/utils/id'

import { getSimplePostList } from '@/api/system/post'
import { getSimpleRoleList } from '@/api/system/role'
import { getUserRoleIds } from '@/api/system/permission'
import EditorSheet from '../modules/editor-sheet.vue'
import PasswordForm from '../modules/password-form.vue'
import RoleAssignForm from '../modules/role-assign-form.vue'

const props = defineProps<{
  id?: string
}>()

definePage({
  style: {
    navigationBarTitleText: '用户详情 - 有序工作台',
    navigationStyle: 'custom',
  },
})

const { hasAccessByCodes } = useAccess()
const dialog = useDialog()
const toast = useToast()
const detailData = ref<UserRespVO | null>()
const editor = ref<InstanceType<typeof EditorSheet>>()
const positions = ref('')
const roles = ref('')
const deleting = ref(false)
const passwordFormVisible = ref(false)
const roleAssignFormVisible = ref(false)
const moreActions = computed(() => {
  const actions = []
  if (hasAccessByCodes(['system:user:update'])) {
    actions.push({ name: '编辑资料', value: 'edit' })
    actions.push({
      name: detailData.value?.status === CommonStatusEnum.ENABLE ? '停用账号' : '启用账号',
      value: 'update-status',
    })
  }
  actions.push({ name: '查看联系人资料', value: 'contact' })
  if (hasAccessByCodes(['system:user:update-password'])) {
    actions.push({ name: '重置密码', value: 'resetPassword' })
  }
  if (hasAccessByCodes(['system:permission:assign-user-role'])) {
    actions.push({ name: '分配角色', value: 'assignRole' })
  }
  if (hasAccessByCodes(['system:user:delete'])) {
    actions.push({ name: '删除用户', value: 'delete' })
  }
  return actions
}) // 更多操作菜单项，按权限显示

/** 返回上一页 */
function handleBack() {
  navigateBackPlus('/pages-system/user/index')
}

/** 加载用户详情 */
const { loadState, readPage } = usePageRead()
async function getDetail() {
  if (deleting.value) return
  await readPage(async () => {
    const id = parseId(props.id)
    if (!id) return false
    const data = await getUser(id)
    if (!data) return false
    detailData.value = data
    positions.value = ''
    roles.value = ''
    if (data.postIds?.length) {
      void getSimplePostList().then((posts) => {
        if (detailData.value?.id === id) positions.value = posts.filter(p => data.postIds?.includes(p.id)).map(p => p.name).join('、')
      }).catch(() => {})
    }
    if (hasAccessByCodes(['system:permission:assign-user-role'])) {
      void Promise.all([getSimpleRoleList(), getUserRoleIds(id)]).then(([items, ids]) => {
        if (detailData.value?.id === id) roles.value = items.filter(item => ids.includes(item.id)).map(item => item.name).join('、')
      }).catch(() => {})
    }
    return !!detailData.value
  })
}

/** 编辑用户 */
function handleEdit() {
  if (hasAccessByCodes(['system:user:update'])) editor.value?.open()
}

/** 删除用户 */
async function handleDelete() {
  const id = parseId(props.id)
  if (!id) {
    return
  }
  try {
    await dialog.confirm({
      title: '提示',
      msg: '确定要删除该用户吗？',
    })
  } catch {
    return
  }
  deleting.value = true
  try {
    // 发起删除
    await deleteUser(id)
    toast.success('删除成功')
    // 通知列表刷新并返回
    uni.$emit('system:user:reload')
    delay(handleBack)
  } finally {
    deleting.value = false
  }
}

/** 处理更多操作 */
function handleMoreAction({ item }: { item: { value: string } }) {
  if (item.value === 'edit') return handleEdit()
  if (item.value === 'contact' && detailData.value) {
    uni.navigateTo({ url: `/pages/contact/detail?id=${detailData.value.id}` })
    return
  }
  if (item.value === 'delete' && hasAccessByCodes(['system:user:delete'])) {
    return handleDelete()
  }
  if (item.value === 'resetPassword') {
    passwordFormVisible.value = true
  } else if (item.value === 'assignRole') {
    roleAssignFormVisible.value = true
  } else if (item.value === 'update-status') {
    return handleUpdateStatus()
  }
}

/** 更新用户状态 */
async function handleUpdateStatus() {
  const id = parseId(props.id)
  if (!id || !detailData.value) {
    return
  }
  const willEnable = detailData.value.status === CommonStatusEnum.DISABLE
  try {
    await dialog.confirm({
      title: '提示',
      msg: willEnable ? '确定要开启该用户吗？' : '确定要禁用该用户吗？',
    })
  } catch {
    return
  }
  // 提交请求
  await updateUserStatus(id, willEnable ? CommonStatusEnum.ENABLE : CommonStatusEnum.DISABLE)
  toast.success(willEnable ? '开启成功' : '禁用成功')
  // 通知列表和详情刷新
  uni.$emit('system:user:reload')
}

/** 初始化 */
onMounted(async () => {
  uni.$on('system:user:reload', getDetail)
  await getDetail()
})

/** 卸载 */
onUnload(() => {
  uni.$off('system:user:reload', getDetail)
})
</script>

<template>
  <yx-detail-page
    title="用户详情" :state="loadState" :busy="deleting" :actions="moreActions"
    :primary="hasAccessByCodes(['system:user:update']) ? '编辑资料' : ''"
    @retry="getDetail" @back="handleBack"
    @select="handleMoreAction" @primary="handleEdit"
  >
    <template v-if="detailData">
      <yx-section>
        <view class="flex items-center gap-32rpx p-38rpx">
          <yx-avatar :src="detailData.avatar" :name="detailData.nickname || detailData.username" :size="126" preview />
          <view class="min-w-0 flex-1">
            <view class="flex items-center gap-14rpx">
              <text class="yx-cut text-40rpx font-bold">{{ detailData.nickname || detailData.username }}</text>
              <yx-status v-if="detailData.status === CommonStatusEnum.ENABLE" label="启用" tone="success" />
              <yx-status v-else label="停用" />
            </view>
            <view class="yx-muted yx-cut mt-12rpx">
              {{ [detailData.deptName || '未分配部门', positions].filter(Boolean).join(' · ') }}
            </view>
          </view>
        </view>
      </yx-section>
      <yx-section title="基本信息">
        <yx-info label="用户账号" :value="detailData.username" />
        <yx-info label="手机号码" :value="detailData.mobile" />
        <yx-info label="电子邮箱" :value="detailData.email" />
        <yx-info label="用户编号" :value="detailData.id" />
      </yx-section>
      <yx-section title="组织信息">
        <yx-info label="所属部门" :value="detailData.deptName" />
        <yx-info label="用户岗位" :value="positions" />
        <yx-info v-if="hasAccessByCodes(['system:permission:assign-user-role'])" label="用户角色" :value="roles" />
      </yx-section>
      <yx-section>
        <wd-collapse>
          <wd-collapse-item title="更多信息" name="account">
            <yx-info label="性别">
              <dict-tag :type="DICT_TYPE.SYSTEM_USER_SEX" :value="detailData.sex" />
            </yx-info>
            <yx-info label="备注" :value="detailData.remark" />

            <yx-info label="最后登录 IP" :value="detailData.loginIp" />
            <yx-info label="最后登录时间" :value="detailData.loginDate ? formatDateTime(detailData.loginDate) : ''" />
            <yx-info label="创建时间" :value="formatDateTime(detailData.createTime)" />
          </wd-collapse-item>
        </wd-collapse>
      </yx-section>
    </template>
    <EditorSheet v-if="detailData" :id="String(detailData.id)" ref="editor" />
    <PasswordForm v-model="passwordFormVisible" :user-id="detailData?.id" @success="getDetail" />
    <RoleAssignForm v-model="roleAssignFormVisible" :user-id="detailData?.id" @success="getDetail" />
  </yx-detail-page>
</template>
