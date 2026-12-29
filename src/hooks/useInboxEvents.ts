import { onHide, onShow } from '@dcloudio/uni-app'
import { onUnmounted, ref, watch } from 'vue'
import { useInboxStore } from '@/store/inbox'
import { useTokenStore } from '@/store/token'
import { useWorkspaceStore } from '@/store/workspace'
import { getEnvBaseUrl } from '@/utils'

/** 仅把实时事件作为失效信号，不信任推送正文。前台轮询兼容未开启 WebSocket 的部署。 */
export function useInboxEvents() {
  const active = ref(false)
  const tokens = useTokenStore()
  const inbox = useInboxStore()
  const workspace = useWorkspaceStore()
  onShow(() => {
    active.value = true
  })
  onHide(() => {
    active.value = false
  })

  const stop = watch([active, () => workspace.scope, () => tokens.validToken], ([visible, owner, token], _, dispose) => {
    if (!visible || !owner || !token) return
    let closed = false
    let task: UniApp.SocketTask | undefined
    let retry: ReturnType<typeof setTimeout> | undefined
    function reconnect() {
      if (!closed && !retry) {
        retry = setTimeout(connect, 15000)
      }
    }
    function connect() {
      retry = undefined
      if (closed) return
      const root = getEnvBaseUrl().replace(/\/admin-api\/?$/, '').replace(/^http/, 'ws')
      // 与服务端 LoginUserHandshakeInterceptor 共用认证约定；H5 握手不支持自定义请求头。
      let url = `${root}/infra/ws`
      // #ifdef H5
      url += `?token=${encodeURIComponent(token)}`
      // #endif
      task = uni.connectSocket({
        url,
        // #ifndef H5
        header: { Authorization: `Bearer ${token}` },
        // #endif
        complete() {},
        fail: reconnect,
      })
      task.onClose(reconnect)
      task.onError(() => {
        task?.close({})
        reconnect()
      })
      task.onOpen(() => {
        if (closed) task?.close({})
        else void inbox.refresh()
      })
      task.onMessage(({ data }) => {
        if (closed || typeof data !== 'string') return
        try {
          const { type } = JSON.parse(data)
          if (type === 'notice-push' || type === 'inbox-changed') {
            inbox.revision++
            void inbox.refresh()
          }
        } catch {
          // 心跳等非 JSON 消息无需刷新。
        }
      })
    }
    const timer = setInterval(() => {
      if (tokens.updateNowTime().hasLogin) void inbox.refresh()
    }, 30000)
    dispose(() => {
      closed = true
      clearInterval(timer)
      clearTimeout(retry)
      task?.close({})
    })
    connect()
  })
  onUnmounted(stop)
}
