import assert from 'node:assert/strict'
import test from 'node:test'
import { latestRequest } from '../src/utils/latest-request.ts'

test('晚到的分页结果不覆盖新筛选，失败可以重试，离开页面忽略未完成请求', async () => {
  const values = []
  const task = latestRequest(value => values.push(value), () => values.push('失败'))
  const old = Promise.withResolvers()
  const first = task.run(() => old.promise)
  await task.run(() => Promise.resolve('新筛选'))
  old.resolve('旧筛选')
  await first
  await task.run(() => Promise.reject(new Error('网络异常')))
  await task.run(() => Promise.resolve('重试成功'))
  const leaving = task.run(() => Promise.resolve('已离开'))
  task.invalidate()
  await leaving
  assert.deepEqual(values, ['新筛选', '失败', '重试成功'])
})
