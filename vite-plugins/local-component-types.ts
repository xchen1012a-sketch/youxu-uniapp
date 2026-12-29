import type { Plugin } from 'vite'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { pascalCase } from '@uni-helper/vite-plugin-uni-components'

/** 声明只来自本地组件目录，不混入第三方文档链接或已移除的组件。 */
export function localComponentTypes(root: string): Plugin {
  const components = path.resolve(root, 'src/components')
  const target = path.resolve(root, 'src/types/local-components.d.ts')

  function generate() {
    const imports = readdirSync(components, { recursive: true, encoding: 'utf8' })
      .filter(file => file.endsWith('.vue'))
      .map((file) => {
        const { dir, name } = path.parse(file)
        const component = pascalCase(name === 'index' ? path.basename(dir) : name)
        return `    ${component}: typeof import('../components/${file.split(path.sep).join('/')}')['default']`
      })
      .sort()
    const content = `// 由 vite-plugins/local-component-types.ts 生成
export {}

declare module 'vue' {
  export interface GlobalComponents {
${imports.join('\n')}
  }
}
`
    if (!existsSync(target) || readFileSync(target, 'utf8') !== content) {
      writeFileSync(target, content)
    }
  }

  return {
    name: 'youxu:local-component-types',
    configResolved: generate,
    configureServer(server) {
      function onChange(file: string) {
        if (file.endsWith('.vue') && path.resolve(file).startsWith(components + path.sep)) generate()
      }
      server.watcher.on('add', onChange).on('unlink', onChange)
    },
  }
}
