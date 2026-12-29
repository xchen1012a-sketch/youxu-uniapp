import uniHelper from '@uni-helper/eslint-config'

export default uniHelper({
  unocss: true,
  vue: true,
  markdown: false,
  ignores: [
    // 忽略uni_modules目录
    '**/uni_modules/',
    // 忽略原生插件目录
    '**/nativeplugins/',
    'dist',
    // unplugin-auto-import 生成的类型文件，每次提交都改变，所以加入这里吧，与 .gitignore 配合使用
    'auto-import.d.ts',
    // vite-plugin-uni-pages 生成的类型文件，每次切换分支都一堆不同的，所以直接 .gitignore
    'uni-pages.d.ts',
    // 插件生成的文件
    'src/pages.json',
    'src/manifest.json',
    // 忽略自动生成文件
    'src/service/**',
    // 忽略非项目维护的 lime-echart 组件
    'src/pages-statistics/components/lime-echart/**',
  ],

  rules: {
    'no-useless-return': 'off',
    'no-console': 'off',
    'no-unused-vars': 'off',
    'vue/no-unused-refs': 'off',
    'unused-imports/no-unused-vars': 'off',
    'eslint-comments/no-unlimited-disable': 'off',
    'jsdoc/check-param-names': 'off',
    'jsdoc/require-returns-description': 'off',
    'ts/no-empty-object-type': 'off',
    'no-extend-native': 'off',
    'import/no-duplicates': ['error', { 'prefer-inline': false }], // 类型和值允许分开导入
    // 纯类型导入放在值导入前；条件编译注释作为分区边界，值导入和副作用导入保持原有顺序
    'perfectionist/sort-imports': ['error', {
      type: 'unsorted',
      groups: ['type-import', 'unknown'],
      partitionByComment: '^\\s*#(?:ifdef|ifndef|endif|else|elif)\\b',
      newlinesBetween: 'ignore',
    }],
    // 允许 if (!id) return 这类单语句单行早退；该规则无可配置选项，只能关闭
    'antfu/if-newline': 'off',
    'style/brace-style': 'off', // 统一使用下方的 brace-style 规则
    'vue/singleline-html-element-content-newline': [
      'error',
      {
        externalIgnores: ['text'],
      },
    ],
    // vue SFC 调换顺序改这里

    'vue/block-order': ['error', {
      order: ['script', 'template', 'style'],
    }],

    'brace-style': ['error', '1tbs', {
      allowSingleLine: true,
    }],
  },
  formatters: {
    /**
     * Format CSS, LESS, SCSS files, also the `<style>` blocks in Vue
     * By default uses Prettier
     */
    css: true,
    /**
     * Format HTML files
     * By default uses Prettier
     */
    html: true,
  },
}, {
  // 移动端纯逻辑测试使用 Node 内置运行器，不依赖浏览器或 Vitest。
  files: ['tests/**/*.test.mjs'],
  rules: {
    'test/no-import-node-test': 'off',
  },
}, {
  // SFC 的 script 在 template 前，允许 computed 等回调引用后声明的同层变量
  files: ['**/*.vue'],
  rules: {
    'ts/no-use-before-define': ['error', {
      classes: false,
      functions: false,
      variables: false,
    }],
  },
})
