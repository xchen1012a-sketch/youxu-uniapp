import assert from 'node:assert/strict'
import test from 'node:test'
import { parseLoginQrcode } from '../src/utils/login-qrcode.ts'

const id = '0123456789abcdef0123456789abcdef'

test('识别管理端登录二维码，只提取票据编号', () => {
  assert.equal(parseLoginQrcode(`YouxuLogin:${id}`), id)
})

test('拒绝其他应用的票据、链接、拼接参数和非法编号', () => {
  for (const value of [
    undefined,
    null,
    '',
    id,
    `OtherLogin:${id}`,
    `https://example.org/${id}`,
    `YouxuLogin:${id.slice(1)}`,
    `YouxuLogin:${id}0`,
    `YouxuLogin:${id.toUpperCase()}`,
    `YouxuLogin:${id}&next=/`,
    ` YouxuLogin:${id}`,
    `YouxuLogin:${id}\n`,
  ]) {
    assert.equal(parseLoginQrcode(value), undefined, String(value))
  }
})
