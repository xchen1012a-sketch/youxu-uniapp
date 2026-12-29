import assert from 'node:assert/strict'
import test from 'node:test'
import { checkDeployment, readFeatures } from '../src/config/options.ts'

test('默认功能不变，关闭登录入口不影响账号密码登录', () => {
  const features = readFeatures({})
  assert.equal(features.tenant, true)
  assert.equal(features.captcha, false)
  assert.equal(features.sms, true)
  assert.equal(features.register, true)
  assert.equal(features.social, true)
  const custom = readFeatures({ VITE_APP_SMS_ENABLE: 'false', VITE_APP_REGISTER_ENABLE: 'false', VITE_APP_SOCIAL_ENABLE: 'false' })
  assert.equal(custom.sms || custom.register || custom.social, false)
  assert.throws(() => readFeatures({ VITE_APP_TENANT_ENABLE: '0' }), /TENANT_ENABLE/)
})

test('发布检查按目标端校验地址和 AppID，不接受本机、示例值和开发预填', () => {
  const local = { VITE_SERVER_BASEURL: 'http://localhost:48080/admin-api' }
  const prod = { VITE_SERVER_BASEURL: 'https://api.company.test/admin-api' }
  assert.throws(() => checkDeployment('h5', local), /VITE_SERVER_BASEURL/)
  assert.throws(() => checkDeployment('h5', { VITE_SERVER_BASEURL: 'https://prod.example.com/admin-api' }))
  assert.throws(() => checkDeployment('app', prod), /VITE_UNI_APPID/)
  assert.throws(() => checkDeployment('mp-weixin', prod), /VITE_WX_APPID/)
  assert.throws(() => checkDeployment('h5', { ...prod, VITE_APP_DEFAULT_LOGIN_PASSWORD: 'fixture' }), /预填/)
  assert.doesNotThrow(() => checkDeployment('h5', prod))
  assert.doesNotThrow(() => checkDeployment('mp-weixin', { ...local, VITE_SERVER_BASEURL__WEIXIN_RELEASE: prod.VITE_SERVER_BASEURL, VITE_WX_APPID: 'wx1234567890abcdef' }))
})
