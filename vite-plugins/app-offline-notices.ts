import type { Plugin } from 'vite'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import process from 'node:process'

/** App 打包器额外复制的脚本不经过 Rollup。 */
export function prepareAppNotices(dir: string) {
  const automator = join(dir, '__uniappautomator.js')
  if (existsSync(automator)) {
    const source = readFileSync(automator, 'utf8')
    const output = source.replace(
      /(crypto\.getRandomValues\(\) not supported\.) See https:\/\/[^/\s]+\/uuidjs\/uuid#getrandomvalues-not-supported/g,
      '$1',
    )
    if (source !== output) writeFileSync(automator, output)
  }
}

export function appOfflineNotices(): Plugin {
  return {
    name: 'youxu:app-offline-notices',
    apply: 'build',
    enforce: 'post',
    renderChunk(source) {
      // H5 和 App 共享图表依赖。在生成文件指纹前内嵌对应版本的许可，保留原始版权行。
      if (!source.includes('/ecomfe/zrender/blob/master/LICENSE.txt')) return null
      const code = source.replace(/^[ \t]*\* https:\/\/[^/\s]+\/ecomfe\/zrender\/blob\/master\/LICENSE\.txt[ \t]*$/gm, () => {
        const local = createRequire(import.meta.url)
        const echarts = createRequire(local.resolve('echarts'))
        const root = dirname(echarts.resolve('zrender/package.json'))
        const license = readFileSync(join(root, 'LICENSE'), 'utf8').trim()
        if (!license || license.includes('*/')) throw new Error('ZRender 许可文本格式异常')
        return license.split(/\r?\n/).map(line => `* ${line}`).join('\n')
      })
      return code === source ? null : { code, map: null }
    },
    closeBundle: {
      order: 'post',
      sequential: true,
      handler() {
        const dir = process.env.UNI_OUTPUT_DIR
        if (process.env.UNI_PLATFORM === 'app' && dir) prepareAppNotices(dir)
      },
    },
  }
}
