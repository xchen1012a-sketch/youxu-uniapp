// 和管理端、UserAvatars 共用持久化路径；仅在渲染时映射为 UniApp 的静态资源。
export const avatarPresets = [
  { name: '蓝色', url: '/avatars/avatar-blue.png' },
  { name: '薄荷绿', url: '/avatars/avatar-mint.png' },
  { name: '粉色', url: '/avatars/avatar-pink.png' },
  { name: '黄色', url: '/avatars/avatar-yellow.png' },
]
export const defaultAvatar = avatarPresets[0].url

export function resolveAvatar(value?: string | null) {
  const src = value?.trim() || ''
  if (!src || src === '/static/images/default-avatar.png') return `/static${defaultAvatar}`
  if (avatarPresets.some(item => item.url === src)) return `/static${src}`
  if (src.startsWith('/avatars/')) return ''
  return src
}
