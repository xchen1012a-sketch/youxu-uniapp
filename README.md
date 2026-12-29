# 有序 Youxu · UniApp 移动端

## 项目简介

uni-app + Vue 3 + TypeScript + Wot UI，提供工作台、通讯录、消息和个人中心。
可单独安装、启动、测试和构建。业务接管理端 `/admin-api`，不依赖 Web 进程或源码。

## 快速启动

在本仓根目录执行，已有代码跳过克隆。Node.js 用 `22.18+`（22.x）或 `24.12+`（24.x），
pnpm 用 [packageManager](package.json) 指定的 `10.10.0`，保留 [补丁](patches/) 与锁文件。

```sh
git clone https://github.com/xchen1012a-sketch/youxu-uniapp.git
cd youxu-uniapp
node -v
pnpm -v
pnpm install --frozen-lockfile
```

### 连接后端

- **已有 API**：提供兼容的管理端地址和测试租户即可，不创建数据库。
- **自建后端**：按 `youxu-server` 的 README 准备 MySQL、Redis 并启动服务。仅新库执行一次服务端 `sql/youxu.sql`。
- **没有 API**：可先完成编译与本地测试，登录及业务操作标为未联调。

H5 默认直连 `http://localhost:48080/admin-api`。需要切换时，在 `env/.env.development.local` 覆盖并重启：

```dotenv
VITE_SERVER_BASEURL=http://127.0.0.1:48080/admin-api
VITE_APP_PROXY_ENABLE=false
```

基址以 `/admin-api` 结尾，不加末尾斜杠。H5 开发代理不作用于 App、小程序或 WebSocket。
真机使用设备可达的测试地址，同步配置上传文件域名和 `/infra/ws`，不要开放后端本地调试环境。

### 启动

先跑 H5，默认 `http://127.0.0.1:9000/`。以下命令二选一：

```bash
bash scripts/dev.sh
```

```powershell
$env:BROWSER = 'none'
pnpm dev:h5
```

其他目标按需启动，先停 H5。自动化设置 `SKIP_OPEN_DEVTOOLS=true`，不拉起图形工具。

| 目标 | 开发命令 | 前提 |
| --- | --- | --- |
| 微信 | `pnpm dev:mp` | 设置 `VITE_WX_APPID`，预览目录 `dist/dev/mp-weixin` |
| App | `pnpm dev:app` | 设置 `VITE_UNI_APPID`，另备原生调试环境 |

### 联调验收

另开终端检查 H5 和实际 API。默认不走 H5 代理；PowerShell 使用 `curl.exe`。

```sh
curl -fsSI http://127.0.0.1:9000/
curl -fsS http://127.0.0.1:48080/admin-api/system/tenant/simple-list
```

租户接口应返回 `code=0` 和目标租户。使用授权账号验证登录、工作台权限、通讯录、本人消息及退出。
H5 验证不代表小程序或真机验收。

## 新项目初始化（AI）

1. 先确认本次是否选用移动端。仅后端 + Web 时跳过本仓；只做后端 + 移动端时不创建 Web。未选平台不要求提供发布凭据。
2. 收集项目名、标识、品牌资源、目标平台、接口基址、租户及目标仓库。在独立副本操作，不复制旧 Git 历史、本地覆盖或构建目录。
3. 核对 [品牌配置](src/config/brand.ts) 的 `mobileTitle`、`nativePackageId` 和 [应用清单](manifest.config.ts) 的 `VITE_APP_TITLE`。区分工程包名、原生包名、微信与 DCloud AppID。
4. 替换 `src/static/logo.png`、`favicon.ico`、`src/static/app/icons` 和协议、隐私文本。确认图标尺寸、签名、回调及微信分环境地址。
5. 按 [功能选项](src/config/options.ts) 核对租户、验证码、短信、注册和社交登录。`VITE_APP_DEFAULT_LOGIN_USERNAME` 和 `VITE_APP_DEFAULT_LOGIN_PASSWORD` 仅限开发覆盖文件；不要把私钥或生产凭据写进 `VITE_*`。
6. 对照 [布局指南](src/components/youxu-ui/README.md)、[菜单](src/menu/modules/) 和 [底部导航](src/tabbar/config.ts) 调整入口与权限。只改生成源，不手改 `src/pages.json`、`src/manifest.json`。
7. 验证目标端构建、标识、缓存隔离和登录回跳；保留许可与第三方声明，授权后再绑定新仓库。

## 测试与构建

先停本仓开发服务或使用独立副本。各端共用生成文件，串行执行：

```sh
pnpm check
pnpm build:app
```

第一条含静态检查、类型、测试、H5、微信构建和路由检查。第二条生成 App 资源，不是签名安装包。
产物位于 `dist/build/` 下的 `h5`、`mp-weixin` 和 `app`。

正式打包前用真实 HTTPS 基址，移除预填、关闭开发代理，按目标执行 `pnpm check:release h5`、
`pnpm check:release mp-weixin` 或 `pnpm check:release app`。默认本机地址不满足发布条件。
[GitHub](.github/workflows/ci.yml) / [Gitea](.gitea/workflows/ci.yml) 只归档主分支验证产物，不上传平台。

## 开发规范

AI 从 [AGENTS.md](AGENTS.md) 或 [CLAUDE.md](CLAUDE.md) 进入[工程规范](.ai-spec/README.md)。
Copyright (c) 2026 Youxu（有序） · [MIT](LICENSE) · [第三方声明](THIRD_PARTY_NOTICES)
