import assert from 'node:assert/strict'
import test from 'node:test'
import { reactive } from 'vue'
import { useFilterDraft } from '../src/hooks/useFilterDraft.ts'
import { departmentMembers, departmentPath, messageText } from '../src/utils/mobile-view.ts'
import { hasFilter, loadFailure, runOnce } from '../src/utils/view-state.ts'

test('取消筛选恢复上次提交的类型和时间范围，删除临时条件', () => {
  const filters = reactive({ status: 0, read: false, dates: [10, 20], name: undefined })
  const { toggle, visible } = useFilterDraft(filters)
  toggle(true)
  filters.status = 1
  filters.read = true
  filters.dates[0] = 15
  filters.name = '测试'
  filters.extra = '未提交'
  toggle(false)
  assert.equal(visible.value, false)
  assert.deepEqual(filters, { status: 0, read: false, dates: [10, 20], name: undefined })

  toggle(true)
  filters.status = 2
  visible.value = false
  toggle(true)
  filters.status = 3
  toggle(false)
  assert.equal(filters.status, 2)
})

test('清除筛选不丢失有效的 0 和 false，未填的日期范围不算筛选', () => {
  assert.equal(hasFilter({ status: 0 }), true)
  assert.equal(hasFilter({ readStatus: false }), true)
  assert.equal(hasFilter({ keyword: '  ', type: undefined, date: [null, undefined] }), false)
  assert.equal(hasFilter({ tags: [0] }), true)
})
test('无权限和网络问题有不同的恢复方式', () => {
  assert.equal(loadFailure({ code: 403 }), 'forbidden')
  assert.equal(loadFailure({ statusCode: 403 }), 'forbidden')
  assert.equal(loadFailure(new Error('timeout')), 'failed')
})
test('提交期间忽略重复触发，失败后可以重试', async () => {
  let count = 0
  const save = runOnce(async () => {
    count++
    if (count === 1) throw new Error('offline')
  })
  const first = save()
  await save()
  await assert.rejects(first, /offline/)
  assert.equal(count, 1)
  await save()
  assert.equal(count, 2)
})
test('岗位搜索保留部门范围，兼容旧版成员接口', () => {
  const users = [{ nickname: '小何', deptId: 1, postNames: ['产品经理'] }, { nickname: '小袁', deptId: 2 }, { nickname: '小周', deptId: 3, postNames: ['产品经理'] }]
  assert.deepEqual(departmentMembers(users, [], 1, ' 经理 '), [users[0]])
})
test('公告在列表、详情均以纯文本显示，保留分段和普通比较符', () => {
  assert.equal(messageText('<p>本周&amp;下周</p><p>上午<br/>下午</p>'), '本周&下周\n上午\n下午')
  assert.equal(messageText('1 < 2，3 > 2'), '1 < 2，3 > 2')
  assert.equal(messageText('<script>bad()</script>通知'), '通知')
})

test('从联系人直接进入末级部门时可回到父部门，并容忍断链及循环', () => {
  const child = { id: 4, parentId: 3 }
  const parent = { id: 3, parentId: 0 }
  assert.deepEqual(departmentPath([child, parent], 4), [parent, child])
  assert.deepEqual(departmentPath([child], 4), [child])
  assert.deepEqual(departmentPath([child, parent], 0), [])
  assert.deepEqual(departmentPath([child, { ...parent, parentId: 4 }], 4).map(d => d.id), [3, 4])
})
