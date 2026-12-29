/** 用户偏好只记录标识；每次显示时重新过滤服务端已撤销的权限或成员。 */
export function currentKeys<T extends string | number>(keys: T[], available: T[]) {
  const allowed = new Set(available)
  return Array.from(new Set(keys)).filter(key => allowed.has(key))
}

export function defaultFavorites(saved: string[] | undefined, available: string[]) {
  // 旧版允许超过 4 个，不裁剪历史选择；显式清空与首次使用不同。
  if (saved) return currentKeys(saved, available)
  return currentKeys(['user', 'dept', 'notice', 'file', ...available], available).slice(0, 4)
}

export function moveKey<T>(keys: T[], index: number, delta: number) {
  const dest = index + delta
  const copy = [...keys]
  if (index < 0 || index >= keys.length || dest < 0 || dest >= keys.length) return copy
  copy.splice(dest, 0, ...copy.splice(index, 1))
  return copy
}

export function scopeKey(user: number, tenant: number | null, visit: number | null) {
  return user > 0 ? [tenant ?? '', user, visit || tenant || ''].join(':') : ''
}

export function visibleMembers<T extends { nickname: string, deptName?: string, deptId?: number }>(people: T[], query: string, dept: number) {
  const keyword = query.trim().toLowerCase()
  if (!keyword) return dept ? people.filter(person => person.deptId === dept) : people
  return people.filter(person => [person.nickname, person.deptName].some(v => v?.toLowerCase().includes(keyword)))
}
