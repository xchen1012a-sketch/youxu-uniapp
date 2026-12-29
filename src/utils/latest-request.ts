/** 只接受最新一次请求，不依赖各平台的网络取消实现。 */
export function latestRequest<T>(accept: (value: T) => void, fail: (error: unknown) => void) {
  let version = 0
  function invalidate() {
    version++
  }
  async function run(request: () => Promise<T>) {
    const current = ++version
    let result: T
    try {
      result = await request()
    } catch (error) {
      if (current === version) fail(error)
      return
    }
    if (current === version) accept(result)
  }
  return { run, invalidate }
}
