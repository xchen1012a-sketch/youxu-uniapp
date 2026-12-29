// 各端 rich-text 支持的属性不同，只生成共同支持的排版标签，不透传原始属性。
const formatting = new Set([
  'p',
  'div',
  'span',
  'strong',
  'b',
  'i',
  'em',
  'u',
  's',
  'del',
  'sub',
  'sup',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'br',
  'hr',
  'blockquote',
  'pre',
  'code',
  'ol',
  'ul',
  'li',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'td',
  'th',
])

function imageTag(attrs: string) {
  const match = attrs.match(/(?:^|\s)src\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+))/i)
  const src = (match?.[1] || match?.[2] || match?.[3] || '').trim()
  if (!/^https?:\/\/[^/]|^\/(?!\/)/i.test(src) || /[\\\s<>"']/.test(src)) return ''
  const safe = src.replace(/&amp;/gi, '&').replace(/&/g, '&amp;')
  return `<img src="${safe}" style="max-width:100%;height:auto">`
}

/** 只允许图片地址；链接保留文字，脚本、表单及嵌入页面不参与渲染。 */
export function sanitizeRichText(content?: string | null) {
  if (!content) return ''
  return content
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|iframe|object|svg|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<[^<>]*>|</g, (raw) => {
      if (raw === '<') return '&lt;'
      const tag = raw.match(/^<(\/?)([a-z][a-z0-9]*)(?=[\s/>])([^<>]*)>$/i)
      if (!tag) return ''
      const name = tag[2].toLowerCase()
      if (name === 'img' && !tag[1]) return imageTag(tag[3])
      return formatting.has(name) ? `<${tag[1]}${name}>` : ''
    })
}
