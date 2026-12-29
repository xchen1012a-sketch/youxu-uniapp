/** 登录 Response VO */
export interface AuthLoginRespVO {
  userId: number // 用户编号
  accessToken: string // 访问令牌
  refreshToken: string // 刷新令牌
  expiresTime: number // 过期时间，单位：毫秒
}

/**
 * 前端存储的用户信息
 */
export interface IUserInfoRes {
  userId: number // 用户编号
  username: string // 用户账号
  nickname: string // 用户昵称
  avatar?: string // 用户头像
  [key: string]: any // 允许其他扩展字段
}

/** 登录用户的菜单信息 Response VO */
export interface AuthMenuRespVO {
  id: number // 菜单编号
  parentId: number // 父菜单 ID
  name: string // 菜单名称
  path?: string // 路由地址，仅菜单类型为菜单或者目录时返回
  component?: string // 组件路径，仅菜单类型为菜单时返回
  componentName?: string // 组件名
  icon?: string // 菜单图标，仅菜单类型为菜单或者目录时返回
  visible: boolean // 是否可见
  keepAlive: boolean // 是否缓存
  alwaysShow?: boolean // 是否总是显示
  children?: AuthMenuRespVO[] // 子菜单
}

/** 登录用户的权限信息 Response VO，额外包括用户信息和角色列表 */
export interface AuthPermissionInfoRespVO {
  user: {
    id: number // 用户编号
    nickname: string // 用户昵称
    avatar: string // 用户头像
    deptId: number // 部门编号
    username: string // 用户账号
    email?: string // 用户邮箱
  } // 用户信息
  roles: string[] // 角色标识数组
  permissions: string[] // 操作权限数组
  menus: AuthMenuRespVO[] // 菜单树
}

/**
 * 上传成功的信息
 */
export interface IUploadSuccessInfo {
  fileId: number
  originalName: string
  fileName: string
  storagePath: string
  fileHash: string
  fileType: string
  fileBusinessType: string
  fileSize: number
}
/**
 * 更新用户信息
 */
export interface IUpdateInfo {
  id: number
  name: string
  sex: string
}
/**
 * 更新用户信息
 */
export interface IUpdatePassword {
  id: number
  oldPassword: string
  newPassword: string
  confirmPassword: string
}
