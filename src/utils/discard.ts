/** 仅编辑过的内容需要确认；重复点按不叠加对话框。 */
export function discardGuard() {
  let confirming = false
  return async function canLeave(dirty?: boolean) {
    if (confirming) return false
    if (!dirty) return true
    confirming = true
    try {
      const result = await uni.showModal({
        title: '放弃未保存的修改？',
        content: '关闭后，本次修改将不会保留。',
        cancelText: '继续编辑',
        confirmText: '放弃修改',
        confirmColor: '#d94252',
      })
      return !!result.confirm
    } catch {
      return false
    } finally {
      confirming = false
    }
  }
}
