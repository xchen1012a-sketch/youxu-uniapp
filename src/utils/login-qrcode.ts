/** 仅接受后端登录票据，不将扫码内容作为跳转地址。 */
export function parseLoginQrcode(value: unknown): string | undefined {
  if (typeof value !== 'string') return
  return /^YouxuLogin:([a-f0-9]{32})$/.exec(value)?.[1]
}
