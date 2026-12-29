import assert from 'node:assert/strict'
import test from 'node:test'
import { departmentMembers, messageKind, shortTime } from '../src/utils/mobile-view.ts'

test('从部门进入搜索不混入其他团队成员，包含子部门，环形数据能结束', () => {
  const depts = [{ id: 1, parentId: 2 }, { id: 2, parentId: 1 }, { id: 3, parentId: 0 }]
  const people = [{ nickname: '小王', deptId: 1 }, { nickname: '小林', deptId: 2 }, { nickname: '小王', deptId: 3 }]
  assert.deepEqual(departmentMembers(people, depts, 1, ' 王 '), [people[0]])
  assert.deepEqual(departmentMembers(people, depts, 1, ''), people.slice(0, 2))
  assert.equal(departmentMembers(people, depts, 0, '王').length, 2)
})
test('站内信按真实模板类型展示，时间按自然日缩写', () => {
  assert.equal(messageKind(1), '公告')
  assert.equal(messageKind(2), '系统')
  assert.equal(messageKind(99), '站内消息')
  const now = new Date(2026, 0, 1, 11)
  assert.equal(shortTime(new Date(2026, 0, 1, 9, 5), now), '09:05')
  assert.equal(shortTime(new Date(2025, 11, 31, 23), now), '昨天')
  assert.equal(shortTime(new Date(2025, 11, 29), now), '周一')
})
