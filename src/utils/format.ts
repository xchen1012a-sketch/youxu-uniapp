import { CommonStatusEnum } from '@/utils/constants'
import { isEmptyValue } from './is'

/** 转换为可选字符串（空值回退 undefined） */
export function toOptionalString(value: unknown) {
  return isEmptyValue(value) ? undefined : String(value)
}

/** 格式化普通展示值：空值返回 fallback（默认留白） */
export function formatDisplayValue(value: unknown, fallback = ''): string {
  return isEmptyValue(value) ? fallback : String(value)
}

/** 格式化 JSON 展示；字符串若不是合法 JSON 则原样返回 */
export function formatJson(value: unknown, fallback = '', space = 2): string {
  if (value === undefined || value === null || value === '') {
    return fallback
  }
  try {
    const jsonValue = typeof value === 'string' ? JSON.parse(value) : value
    return JSON.stringify(jsonValue, null, space)
  } catch {
    return typeof value === 'string' ? value : fallback
  }
}

/** 转义 XML 文本 */
export function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/** 移除 HTML 标签并合并空白字符 */
export function stripHtmlTags(content: string) {
  return content
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** 判断内容是否包含 HTML 标签（区分富文本与纯文本） */
export function isHtmlContent(content?: string) {
  return /<[a-z][\s\S]*>/i.test(content || '')
}

/** 判断是否为编辑器产出的富文本：要有闭合标签或 br、img 等空元素，比较符不算标签 */
export function isRichTextContent(content?: string) {
  return /<\/[a-z][\w-]*\s*>|<(?:br|hr|img|video|audio|iframe)\b[^<>]*>/i.test(content || '')
}

export { sanitizeRichText } from './rich-text'

/** 生成彩色标签的 custom-style 字符串（wd-tag 的 customStyle 只接受字符串，传对象会拼成 [object Object]） */
export function getColorTagStyle(color?: string) {
  return `background-color: ${color || '#909399'}; color: #fff;`
}

/** 构建带启停状态的选项：停用项置底并禁用，组内保持原顺序 */
export function buildStatusOptions<T extends { disabled?: boolean, status?: number }>(
  list: T[],
): (T & { disabled: boolean })[] {
  const options = list.map(item => ({
    ...item,
    disabled: Boolean(item.disabled) || item.status === CommonStatusEnum.DISABLE,
  }))
  return [
    ...options.filter(item => item.status !== CommonStatusEnum.DISABLE),
    ...options.filter(item => item.status === CommonStatusEnum.DISABLE),
  ]
}
