import { useToast } from '@wot-ui/ui/components/wd-toast'
import { parseLoginQrcode } from '@/utils/login-qrcode'

export function useLoginScan() {
  const toast = useToast()
  /** 扫码只打开本地确认页，不直接登录，不跳转二维码中的URL */
  async function handleScan() {
  // #ifndef H5
    try {
      const result = await uni.scanCode({ scanType: ['qrCode'] })
      const qrcodeId = parseLoginQrcode(result.result)
      if (!qrcodeId) {
        toast.warning('请扫描本系统电脑登录页的二维码')
        return
      }
      uni.navigateTo({ url: `/pages-core/auth/qrcode/index?qrcodeId=${qrcodeId}` })
    } catch (error) {
      if (!(error as UniApp.GeneralCallbackResult).errMsg?.includes('cancel')) {
        toast.error('扫码失败，请重试')
      }
    }
  // #endif
  }

  return handleScan
}
