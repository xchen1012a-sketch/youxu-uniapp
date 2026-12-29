// 仅管理可重建的持久化副本。当前页面仍可使用内存字典，下次冷启动再拉取。
const cacheKeys = ['dict']

export function clearLocalCache() {
  for (const key of cacheKeys) uni.removeStorageSync(key)
}

/** 按 UTF-8 估算可清理的字节，不把同源其他应用或用户偏好算入。 */
export function cacheSizeKB() {
  let bytes = 0
  for (const key of cacheKeys) {
    const data = uni.getStorageSync(key)
    if (!data) continue
    const text = typeof data === 'string' ? data : JSON.stringify(data)
    for (const char of text) {
      const code = char.codePointAt(0)!
      bytes += code < 128 ? 1 : code < 2048 ? 2 : code < 65536 ? 3 : 4
    }
  }
  return Math.ceil(bytes / 1024)
}
