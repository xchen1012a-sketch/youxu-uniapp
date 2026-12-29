import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'

test('所有公共组件使用 yx 前缀，easycom 能解析到同名组件', () => {
  const root = new URL('../src/', import.meta.url)
  const { custom } = JSON.parse(readFileSync(new URL('easycom.json', root), 'utf8'))
  const pattern = '^yx-(.*)'
  assert.ok(custom[pattern])
  const tags = readdirSync(new URL('components/youxu-ui/', root), { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
  assert.ok(tags.includes('yx-page'))
  for (const tag of tags) {
    assert.match(tag, /^yx-[a-z]+(?:-[a-z]+)*$/)
    const url = tag.replace(new RegExp(pattern), custom[pattern])
    assert.equal(url, `@/components/youxu-ui/${tag}/${tag}.vue`)
    assert.ok(existsSync(new URL(url.slice(2), root)), tag)
  }
})

test('本地组件声明覆盖全部 Vue 文件，且没有外部仓库链接', () => {
  const root = new URL('../src/', import.meta.url)
  const dts = readFileSync(new URL('types/local-components.d.ts', root), 'utf8')
  assert.doesNotMatch(dts, /https?:\/\//)
  const files = readdirSync(new URL('components/', root), { recursive: true })
    .filter(file => file.endsWith('.vue'))
  for (const file of files) {
    assert.ok(dts.includes(`/components/${file.replaceAll('\\', '/')}'`), file)
  }
  assert.equal(dts.match(/typeof import\(/g)?.length, files.length)
})
