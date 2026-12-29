# 有序 Youxu 移动端 · youxu-uniapp

uni-app / Vue 3 / TypeScript / Wot UI / Pinia / UnoCSS / z-paging。工程包 `@youxu/uniapp`，H5 默认 `http://127.0.0.1:9000/`，使用管理端账号直连 `youxu-server`。

## 接手前先判断

- **AI 入口**：先读 [AGENTS.md](AGENTS.md) 或 [CLAUDE.md](CLAUDE.md)，再按[工程规范索引](.ai-spec/README.md)读必读项。只做文档或静态审查时，不启动服务、不操作数据库。
- **本地联调**：MySQL + Redis → `youxu-server:48080` → Web（`5666`）或 H5（`9000`）。三仓独立，两个前端互不依赖。用不同终端运行各服务，默认只监听回环地址。
- **已有环境**：先核对目录、分支、工作区和端口归属。默认用命令行和接口验证，不启动浏览器。服务已就绪就复用；不确定目标库、凭据来源或操作授权时先确认，不终止其他项目的进程，不重置他人的改动。

## 本地运行

### 1. 获取代码

仅首次检出时，在父目录把 `<UNIAPP_REPO_URL>` 替换为团队提供的仓库地址。已有代码直接进入仓库根目录，跳过 `clone`。不要把令牌拼进地址。

```sh
git clone "<UNIAPP_REPO_URL>" youxu-uniapp
cd youxu-uniapp
git status --short --branch
```

暂未提供移动端远端时，使用团队交付的**完整源码包**，解压到独立目录，跳过 Git 命令；不要从上游项目重新拉取。确认包含 [补丁](patches/)、[锁文件](pnpm-lock.yaml)、[组件规则](src/easycom.json)、[公共组件](src/components/youxu-ui/)、`src/config/`、`src/types/`、`tests/`、`vite-plugins/` 和许可文件，不复制旧项目的 `.git`、依赖、构建目录或本机配置。

以下命令均在 `youxu-uniapp/` 运行。只需要开发移动端时，不安装 Web 工作区依赖。

### 2. 准备环境

需要 Git、Node.js `^22.18.0` 或 `^24.12.0`。按[项目清单](package.json)在本仓根目录核对版本；**移动端使用 pnpm 10.10.0**，不是 Web 的 11.16.0。若版本不符，用团队的版本管理器切换；已安装 Corepack 时可用 `corepack pnpm --version` 检查，后续统一用 `corepack pnpm` 代替 `pnpm`。

```sh
node -v
pnpm -v
pnpm install --frozen-lockfile
```

保留 [pnpm 补丁配置](pnpm-workspace.yaml)和 `patches/`；安装阶段会生成基础文件并配置 Husky。不要手工修改生成的清单。锁文件不匹配时先核对目录、版本、分支及锁文件，不删除锁文件重装。

### 3. 连接后端

**本仓不建库。** 有可用的 `youxu-server` 时直接复用。全新环境先按服务端仓库 README 的「本地运行」启动 MySQL 8 和 Redis，**只执行一次服务端 `sql/youxu.sql`**，再启动后端。已有数据库跳过全量脚本，升级由服务端单独处理。两端共用管理账号和 `/admin-api`，不是 `/app-api`。

先在终端执行下面的探测。仅联调远程环境时将地址换成实际后端。预期输出非空租户数量；失败时先排查后端，不要重建数据库。

```sh
node -e "fetch('http://127.0.0.1:48080/admin-api/system/tenant/simple-list').then(r=>r.json()).then(b=>{if(b.code===0 && Array.isArray(b.data) && b.data.length>0)console.log('tenants',b.data.length);else process.exitCode=1})"
```

[默认环境](env/.env)的 `VITE_SERVER_BASEURL=http://localhost:48080/admin-api`，H5 默认直连；**不需要启动 Web 管理端**。如需覆盖，在 `env/.env.development.local` 中只写有差异的值：

```dotenv
VITE_SERVER_BASEURL=http://127.0.0.1:48080/admin-api
VITE_APP_PROXY_ENABLE=false
VITE_APP_SMS_ENABLE=false
VITE_APP_SOCIAL_ENABLE=false
```

- 接口基址以 `/admin-api` 结尾，不带末尾斜杠。H5 需开发代理时开启 `VITE_APP_PROXY_ENABLE`，默认前缀 `VITE_APP_PROXY_PREFIX=/admin-api`，由 [Vite](vite.config.ts) 去掉前缀后转到基址。小程序和 App 直接使用基址。
- `VITE_APP_TENANT_ENABLE=true`、`VITE_APP_CAPTCHA_ENABLE=false` 对应后端本地配置；`VITE_APP_REGISTER_ENABLE`、`VITE_APP_SMS_ENABLE`、`VITE_APP_SOCIAL_ENABLE` 控制注册、短信登录与找回、社交登录与绑定。开关只写 `true` 或 `false`。见[选项定义](src/config/options.ts)。
- 开发默认不预填登录信息。`VITE_APP_DEFAULT_LOGIN_USERNAME`、`VITE_APP_DEFAULT_LOGIN_PASSWORD` 只用于本机专用测试账号；勿在通用或生产配置里预填。`VITE_*` 会进入客户端，不放私钥或生产凭据。改动后重启开发服务。

### 4. 启动服务

建议先跑 H5，以下命令二选一。使用 [开发脚本](scripts/dev.sh) 或等价的 PowerShell 命令。默认地址 `http://127.0.0.1:9000/`，实际端口以启动日志为准。

```bash
bash scripts/dev.sh
```

```powershell
$env:BROWSER = 'none'
pnpm dev:h5
```

需要其他端时先停 H5，避免共用清单被并发改写。AI 执行微信构建前设置 `SKIP_OPEN_DEVTOOLS=true`（PowerShell：`$env:SKIP_OPEN_DEVTOOLS='true'`；Bash：`export SKIP_OPEN_DEVTOOLS=true`）。

| 目标 | 准备 | 开发流程 |
| --- | --- | --- |
| 微信小程序 | 设置 `VITE_WX_APPID`，配置平台域名 | `pnpm dev:mp`，人工预览时导入 `dist/dev/mp-weixin` |
| 原生 App | 设置 `VITE_UNI_APPID`，准备设备和打包环境 | `pnpm dev:app`，结合原生工具调试 |

微信开发、体验、正式版可分别用 `VITE_SERVER_BASEURL__WEIXIN_DEVELOP`、`VITE_SERVER_BASEURL__WEIXIN_TRIAL`、`VITE_SERVER_BASEURL__WEIXIN_RELEASE` 覆盖基址。真机的 `localhost` 指设备自己；使用设备可达的专用开发环境，同时配置文件域名和 WebSocket。不要把服务端 `local` 调试环境直接对外开放。

## 联调验收

另开终端检查 H5。默认直连时，业务请求发往 `48080` 而非 `9000`；只在开启 H5 代理后才通过 `9000/admin-api` 探测接口。

```sh
node -e "fetch('http://127.0.0.1:9000/').then(r=>{console.log('H5',r.status);if(r.status!=200)process.exitCode=1})"
```

H5 返回 200 后，用授权测试账号按下表检查。路径相对 `/admin-api`，检查业务码 `code=0`。登录带 `tenant-id` 和 JSON 字段 `username`、`password`，认证请求再带 `Authorization: Bearer <accessToken>`。启用验证码时走正常验证流程。无账号时明确记录仅完成匿名探测。

| 场景 | 预期结果 |
| --- | --- |
| `POST /system/auth/login` → `GET /system/auth/get-permission-info` | 同一账号的用户、角色和权限；普通用户只看到有权访问的入口 |
| `GET /system/user/profile/workspace` | 常用、星标、最近访问按账号与租户隔离；首次无偏好时允许为空。主题、布局、角标保存在本机 |
| `GET /system/user/simple-list` | 通讯录有成员；岗位搜索依赖 `postNames`，无岗位允许为空 |
| `GET /system/notify-message/get-unread-count`、`GET /system/notify-message/my-get?id=<本人消息ID>` | 未读数非负；有消息时核对本人详情，已撤回时可为空 |
| `POST /system/auth/logout` | 注销本次测试会话。切换账号、租户时检查旧数据不串用 |

## 开发定位与排障

- **请求失败**：先核对端、模式和基址，再看[登录 API](src/api/login.ts)、[请求入口](src/http/http.ts)、[拦截器](src/http/interceptor.ts)、[令牌状态](src/store/token.ts)。只支持成对的访问和刷新令牌。普通请求同会话最多重发一次；上传下载参与续期但不自动重发。短暂断网保留会话，明确失效才重新登录。
- **消息与头像**：消息中心通过 [`/infra/ws`](src/hooks/useInboxEvents.ts) 接收更新信号，前台每 30 秒刷新未读数。生产使用 HTTPS/WSS，转发升级请求并避免记录认证参数。头像依赖[文件上传](src/api/infra/file/index.ts)和个人资料，`VITE_UPLOAD_TYPE=server` 为默认，仅已配置预签名服务时用 `client`。
- **新增功能**：参考[移动端布局复用指南](src/components/youxu-ui/README.md)。在 [src/api](src/api/) 定义接口，复用 `yx-*` 组件。主包放工作台、通讯录、消息、我的；账号放 `pages-core`，系统管理放 `pages-system`，基础设施放 `pages-infra`，图表留在 `pages-statistics`。
- **页面找不到**：核对 [菜单](src/menu/modules/)、唯一 key、权限码和[底部导航](src/tabbar/config.ts)。新分包同步 `vite.config.ts` 的 `UniPages.subPackages`。页面和清单由 `definePage`、[pages.config.ts](pages.config.ts) 和 [manifest.config.ts](manifest.config.ts) 生成。不要手改 `src/pages.json`、`src/manifest.json` 或生成类型。切分支残留旧分包时停服，确认生成文件已忽略后移开这两个 JSON，再执行 `pnpm init-baseFiles`。
- **缓存和会话**：清缓存只移除本机持久化字典，保留登录态、主题、内存字典和待同步偏好。偏好按字段更新，离线改动下次进入主页面重试。多步写入前校验会话；切换账号不会撤回已到服务端的操作。公告和邮件复用 `yx-rich-text`。

### 新项目品牌与发布

[品牌配置](src/config/brand.ts) 中 `nativePackageId` 默认为 `com.youxu.app`。独立应用首次发布前更换唯一标识，并核对 Android 包名、iOS Bundle ID、签名、第三方回调、DCloud 与微信 AppID。应用标题、图标（`src/static/logo.png`、`favicon.ico`、`src/static/app/icons`）、协议和隐私文本分别调整。检查生成清单的 `app-plus.distribute.android.packagename` 和 `app-plus.distribute.ios.appid`。

生产覆盖写入 `env/.env.production.local`，使用真实 HTTPS 基址，移除登录预填，关闭 H5 开发代理。按目标运行 `pnpm check:release h5`、`pnpm check:release mp-weixin` 或 `pnpm check:release app`，通过后再执行 `pnpm build:h5`、`pnpm build:mp` 或 `pnpm build:app`。示例本机地址不通过发布检查是预期结果。配置检查不上传、不代替平台域名、签名、设备和真实上传验证。

## 验证与交付

多端共用生成文件。先停本仓开发服务，或在独立副本内串行执行 `pnpm check`（等同 `bash scripts/check.sh`）：ESLint、类型、测试、H5、微信构建及菜单路由校验。涉及原生端另跑 `pnpm build:app`。产物在 `dist/build/`，编译通过不等于真机验收。

AI 汇报时说明：实际目录和版本、启动或复用的服务、执行的检查及结果、未验证项。接口成功不代表页面已验收。不要回显凭据、令牌或完整请求头。只停止本次启动且确认应停止的进程（前台服务用 Ctrl+C）。

详细门禁见[验证要求](.ai-spec/verification.md)。

## 许可

Copyright (c) 2026 Youxu（有序）。本项目自有代码采用 [MIT License](LICENSE)。第三方代码和资源保留各自的许可，见 [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES) 及组件附带声明。
