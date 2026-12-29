# 移动端架构

## 代码归属

- [主包](../src/pages)只放启动与核心导航页面，账号、系统、基础设施分别在 `pages-core`、`pages-system`、`pages-infra`。重型图表留在 `pages-statistics`，避免主包静态引用分包实现。新增分包同步[构建配置](../vite.config.ts)，复核实际体积和加载路径。
- 页面私有逻辑就近维护，跨页面复用再提到 [组件](../src/components)、[组合函数](../src/hooks)或[工具](../src/utils)。[状态](../src/store)按生命周期归属。保留 `yx-*` 组件与代码生成模板的约定。
- [页面配置](../pages.config.ts)、页面的 `definePage`、[应用配置](../manifest.config.ts)是生成源；不手改 `src/pages.json`、`src/manifest.json` 和自动生成的类型。冷启动和常规构建共用 [easycom](../src/easycom.json)。
- [工作台菜单](../src/menu/modules)按模块自动加载，菜单标识全局唯一，权限和目标页同时核对。[底部导航](../src/tabbar/config.ts)指向主包；公开页面核对[路由守卫](../src/router/interceptor.ts)。删除模块同步清理菜单、API、枚举、存储引用、静态资源和专用依赖。
- 新增 `yx-*` 时保持组件目录和同名 Vue 文件一致；通过[组件类型插件](../vite-plugins/local-component-types.ts)刷新并核对[本地组件声明](../src/types/local-components.d.ts)，不手改生成结果。消费 `youxu-server` 移动模板时按归档内 `src/` 对齐目标目录，核对分包与菜单，不复制整个顶层目录。
- 依赖和脚本见[项目清单](../package.json)，覆盖版本和补丁看[工作区配置](../pnpm-workspace.yaml)。依赖变更同步[锁文件](../pnpm-lock.yaml)，不引用外层文件、另一仓源码或个人绝对路径。

## 接口消费

移动端直接消费管理接口 `/admin-api`，不经过 Web 管理端。以对应模块的 `controller.admin`、请求响应类型、权限和实际序列化配置为准。如同时选用 Web，可对照共用场景；不导入其他仓代码，也不以页面推测契约。

[API](../src/api)维护调用和类型，页面复用已有封装。请求、错误和令牌刷新先查[请求入口](../src/http/http.ts)、[拦截器](../src/http/interceptor.ts)及[令牌状态](../src/store/token.ts)。接口变化按[契约先行](principles.md#契约先行)处理，注明核对的服务端或契约版本；本仓检查不启动或拉取其他仓库。

## 会话与请求

- 登录入口看 [认证 API](../src/api/login.ts)、[用户状态](../src/store/user.ts)和[令牌状态](../src/store/token.ts)。访问令牌、刷新令牌与权限返回的用户匹配后才发布登录态；冷启动时缺项或身份不一致不得恢复旧账号。
- 调用前由[请求策略](../src/http/policy.ts)区分外部、租户查询、匿名、显式凭据和本人业务。保持按路径匹配，不让查询串改变认证分类。登录租户变化清理原身份；访问租户切换保留登录身份，但旧请求和排队任务失效。
- 普通请求与[上传](../src/api/infra/file/index.ts)、[下载](../src/utils/download.ts)共享同会话续期。可重试的普通请求最多重发一次，文件传输不自动重放。临时断网或服务异常保留会话，明确失效才清理；不要直接套用 Web 的重新认证策略。
- 多步操作在发送、接收和写回前核对所属会话。已发出的写操作不会因客户端取消而撤销；补偿或重试须核对实际提交结果。

## 跨端数据

| 场景 | 权威入口与约束 |
| --- | --- |
| 工作台 | [菜单发现](../src/menu/index.ts)与[偏好状态](../src/store/workspace.ts)分开。按[作用域](../src/utils/workspace.ts)隔离本机数据和待提交项；[同步接口](../src/api/system/user/workspace.ts)按字段更新，区分无记录、未提交和用户清空。服务端个人资料路径有访问租户例外，不从本机键推断远端分区 |
| 通讯录与头像 | [用户 API](../src/api/system/user/index.ts)核对简要用户和可选岗位名称；[头像适配](../src/utils/avatar.ts)区分预置资源与上传地址。设备端另核对文件域名 |
| 消息 | [收件箱](../src/store/inbox.ts)以本人接口为准，[实时事件](../src/hooks/useInboxEvents.ts)只触发刷新，保留前台轮询。详情由[本人消息 API](../src/api/system/notify/message/index.ts)恢复，不依赖列表缓存或管理员权限。断连、撤回、已读与未读分别验证 |
| 导航 | 沿[路由约定](../src/router/README.md)检查公开页、登录回跳和深链；沿[底部导航约定](../src/tabbar/README.md)检查主包路径、高亮与角标。仅 PC 使用的菜单不要求落到移动页面 |
