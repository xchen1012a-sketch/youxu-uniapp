interface Department { id: number, parentId?: number }
interface Member { nickname: string, postNames?: string[], deptId?: number, deptName?: string }

/** 入口可能是任意一级部门，而不是从根目录逐层进入。 */
export function departmentPath<T extends Department>(departments: T[], id: number) {
  const byId = new Map(departments.map(item => [item.id, item]))
  const seen = new Set<number>()
  const path: T[] = []
  let current = byId.get(id)
  while (current?.id && !seen.has(current.id)) {
    path.push(current)
    seen.add(current.id)
    current = byId.get(current.parentId || 0)
  }
  return path.reverse()
}

export function departmentMembers<T extends Member>(people: T[], departments: Department[], department: number, query: string) {
  const parents = new Map(departments.map(item => [item.id, item.parentId]))
  const keyword = query.trim().toLowerCase()
  return people.filter((person) => {
    if (keyword && ![person.nickname, person.deptName, ...(person.postNames || [])].some(value => value?.toLowerCase().includes(keyword))) return false
    if (!department) return true
    const seen = new Set<number>()
    let id = person.deptId
    while (id && !seen.has(id)) {
      if (id === department) return true
      seen.add(id)
      id = parents.get(id)
    }
    return false
  })
}

/** 公告编辑器可能返回 HTML，始终作为文本插值，避免注入外部资源。 */
export function messageText(content?: string) {
  const entities: Record<string, string> = { 'nbsp': ' ', 'lt': '<', 'gt': '>', 'amp': '&', 'quot': '"', '#39': '\'' }
  return (content || '')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<br\s*\/?>|<\/(?:p|div|li|h[1-6])>/gi, '\n')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/&(nbsp|lt|gt|amp|quot|#39);/g, (_, key: string) => entities[key])
    .trim()
}

export function messageKind(type: number) {
  return type === 1 ? '公告' : type === 2 ? '系统' : '站内消息'
}

export function shortTime(value: Date | number | string, now = new Date()) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const day = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
  const age = (day(now) - day(date)) / 86400000
  const pad = (n: number) => String(n).padStart(2, '0')
  if (age === 0) return `${pad(date.getHours())}:${pad(date.getMinutes())}`
  if (age === 1) return '昨天'
  if (age > 1 && age < 7) return `周${'日一二三四五六'[date.getDay()]}`
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}
