import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { avatarPresets, defaultAvatar, resolveAvatar } from '../src/utils/avatar.ts'

test('管理端四种预设头像都能读取移动端本地资源，保存仍用后端原路径', () => {
  assert.deepEqual(avatarPresets.map(p => p.url), ['blue', 'mint', 'pink', 'yellow'].map(color => `/avatars/avatar-${color}.png`))
  for (const item of avatarPresets) {
    const src = resolveAvatar(item.url)
    assert.equal(src, `/static${item.url}`)
    assert.ok(existsSync(new URL(`../src${src}`, import.meta.url)))
  }
})
test('默认头像兼容旧缓存，上传图片保留完整签名地址', () => {
  assert.equal(resolveAvatar('/static/images/default-avatar.png'), resolveAvatar(defaultAvatar))
  assert.equal(resolveAvatar('https://cdn.example.com/a.png?x=1&sig=2'), 'https://cdn.example.com/a.png?x=1&sig=2')
  for (const empty of [undefined, null, '', '  ']) {
    assert.equal(resolveAvatar(empty), resolveAvatar(defaultAvatar))
  }
  assert.equal(resolveAvatar('/avatars/other.png'), '')
})
