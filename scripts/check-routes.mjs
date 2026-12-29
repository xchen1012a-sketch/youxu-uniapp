import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { nativePackageId } from '../src/config/brand.ts'

const manifest = JSON.parse(readFileSync('src/manifest.json', 'utf8'))
const distribution = manifest['app-plus'].distribute
assert.match(nativePackageId, /^[a-z][a-z0-9]*(?:\.[a-z][a-z0-9]*)+$/i, '原生包名应使用反向域名格式')
assert.equal(distribution.android.packagename, nativePackageId, 'Android 包名未同步')
assert.equal(distribution.ios.appid, nativePackageId, 'iOS Bundle ID 未同步')

// 检查最终发布清单，而不是开发时可能过期的 src/pages.json。
const app = JSON.parse(readFileSync('dist/build/mp-weixin/app.json', 'utf8'))
const routes = new Set(app.pages)
for (const { root, pages } of app.subPackages ?? []) {
  for (const page of pages) {
    const route = `${root.replace(/\/$/, '')}/${page}`
    assert(!routes.has(route), `重复路由：${route}`)
    routes.add(route)
  }
}
for (const { pagePath } of app.tabBar?.list ?? []) {
  assert(app.pages.includes(pagePath), `底部导航未指向主包页面：${pagePath}`)
}

const directory = 'src/menu/modules'
const keys = new Set()
for (const file of readdirSync(directory, { recursive: true })) {
  if (!file.endsWith('.ts')) continue
  const { default: group } = await import(pathToFileURL(resolve(directory, file)).href)
  for (const { menus } of group.subGroups) {
    for (const { key, url, onlyPc } of menus) {
      assert(key && !keys.has(key), `${file}：菜单标识缺失或重复：${key}`)
      keys.add(key)
      if (onlyPc) continue
      const route = url?.split('?')[0].replace(/^\//, '')
      assert(routes.has(route), `${file}：菜单 ${key} 没有对应页面：${url}`)
    }
  }
}
console.log(`检查通过：${routes.size} 个页面、${keys.size} 个工作台菜单。`)
