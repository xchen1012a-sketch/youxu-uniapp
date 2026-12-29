import assert from 'node:assert/strict'
import test from 'node:test'
import { currentKeys, defaultFavorites, moveKey, scopeKey, visibleMembers } from '../src/utils/workspace.ts'

test('首次只推荐有权访问的应用，用户清空后不自动补回', () => {
  const available = ['file', 'user', 'role', 'dept', 'post']
  assert.deepEqual(defaultFavorites(undefined, available), ['user', 'dept', 'file', 'role'])
  assert.deepEqual(defaultFavorites([], available), [])
  assert.deepEqual(defaultFavorites(['notice', 'file', 'file', 'user'], available), ['file', 'user'])
  assert.deepEqual(defaultFavorites(available, available), available)
})

test('重排保留边界、原顺序和已过滤的权限范围', () => {
  const input = ['a', 'b', 'c']
  assert.deepEqual(moveKey(input, 0, -1), input)
  assert.deepEqual(moveKey(input, 1, 1), ['a', 'c', 'b'])
  assert.deepEqual(currentKeys([3, 1, 2, 2], [2, 3]), [3, 2])
  assert.deepEqual(input, ['a', 'b', 'c'])
})

test('登录账户、所属租户和访问租户隔离，未登录时不写入', () => {
  assert.equal(scopeKey(-1, 2, null), '')
  assert.equal(scopeKey(1, 2, null), scopeKey(1, 2, 2))
  assert.equal(new Set([scopeKey(1, 2, 3), scopeKey(1, 2, null), scopeKey(2, 2, 3), scopeKey(1, 4, 3)]).size, 4)
})

test('通讯录按当前部门查看成员，关键词跨部门匹配并忽略空格和大小写', () => {
  const people = [{ nickname: '小林', deptId: 1, deptName: '产品部' }, { nickname: 'Tina', deptId: 2, deptName: '设计部' }]
  assert.deepEqual(visibleMembers(people, '', 1), people.slice(0, 1))
  assert.deepEqual(visibleMembers(people, ' tIN ', 1), people.slice(1))
  assert.deepEqual(visibleMembers(people, '设计', 0), people.slice(1))
  assert.deepEqual(visibleMembers(people, '产品', 0), people.slice(0, 1))
  assert.deepEqual(visibleMembers(people, '', 0), people)
})
