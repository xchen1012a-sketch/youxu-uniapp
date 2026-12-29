import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { appOfflineNotices, prepareAppNotices } from '../vite-plugins/app-offline-notices.ts'

test('各端在生成资源指纹前内嵌图表许可，保留版权和实际服务地址', () => {
  const plugin = appOfflineNotices()
  const api = 'const api = "https://example.org/api"'
  const original = `/*! Copyright (c) 2013, Baidu Inc.\n* https://example.org/ecomfe/zrender/blob/master/LICENSE.txt\n*/${api}`
  const { code } = plugin.renderChunk(original)
  assert.match(code, /Copyright \(c\) 2013/)
  assert.match(code, /Redistribution and use/)
  assert.doesNotMatch(code, /zrender\/blob/)
  assert.ok(code.endsWith(api))
  assert.equal(plugin.renderChunk(code), null)
})

test('App 自动化脚本去除外链，保留原始错误提示', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'youxu-app-notices-'))
  const tools = join(dir, '__uniappautomator.js')
  writeFileSync(tools, 'throw new Error("crypto.getRandomValues() not supported. See https://example.org/uuidjs/uuid#getrandomvalues-not-supported")')
  t.after(() => {
    unlinkSync(tools)
    rmdirSync(dir)
  })
  prepareAppNotices(dir)
  prepareAppNotices(dir)
  assert.equal(readFileSync(tools, 'utf8'), 'throw new Error("crypto.getRandomValues() not supported.")')
})
