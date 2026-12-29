# 移动端验证要求

## 三道门禁

1. 动手前：按[工作准则](principles.md)核对授权、依赖和契约，按[实际影响分级](change-levels.md)，明确要验收的结果。
2. 改动中：每次行为变化运行对应测试并复核使用方。失败时先定位原因，停止依赖失败结果的步骤，修正后重跑。
3. 完成前：核查最终差异和全部适用证据；按下方清单逐项判断，不以构建成功替代验收。

## 代码质量检查

在本仓根目录执行。Node 与 pnpm 以本仓 [package.json](../package.json) 的 `engines` 和 `packageManager` 为准，不套用另一端版本。环境及安装见[快速启动](../README.md#快速启动)。

| 触发 | 入口与范围 | 判断方式 |
| --- | --- | --- |
| 文档、规范变更 | 从 [AGENTS.md](../AGENTS.md)、[CLAUDE.md](../CLAUDE.md) 和[仓根 README](../README.md) 跟读[索引](README.md)，核对本仓链接、锚点和引用命令 | 规则按任务可达，命令与脚本一致；生效约束变更用正例和受控反例核对选择范围、失败原因及退出状态 |
| 源码或样式变更 | `pnpm lint`、`pnpm type-check` | 核对 [ESLint](../eslint.config.mjs) 与 [TypeScript](../tsconfig.json) 的覆盖范围，生成文件、忽略目录另查 |
| 行为变化 | `pnpm test`，按[测试规范](testing.md)补足端上验证 | 目标用例确实被执行；区分模拟、编译和真实联调 |
| 提交前 | `bash scripts/check.sh` 或 `pnpm check` | 静态检查、类型、测试、H5 和微信生产构建依次成功，[路由检查](../scripts/check-routes.mjs)读取微信产物核对菜单键、非 PC 目标页和底部导航，并从生成清单核对原生标识 |
| 分包、依赖或构建调整 | `pnpm install --frozen-lockfile`，核对补丁、冷启动和 `dist/build` 下的 `h5`、`mp-weixin` | 清单、分包和实际资源一致；检查主包体积、失效链接和残留资源 |
| App 或平台能力变化 | 按目标执行 `pnpm build:app`，预览或真机操作另核对授权 | 核对条件编译、系统权限和失败路径，注明设备、环境与未覆盖项 |
| 环境、认证或移动接口变化 | 按[联调验收](../README.md#联调验收)检查目标平台实际使用的地址、租户、响应和失败分支 | 区分 H5 直连、H5 代理、微信环境覆盖与设备地址；本机访问成功不等于真机可用 |
| 正式打包前 | 运行 `pnpm check:release h5`、`pnpm check:release mp-weixin` 或 `pnpm check:release app`，与目标一致 | [发布检查](../scripts/check-release.mjs)读取生产配置；校验失败先修配置再打包。`pnpm check` 不含此步骤，也不含 App 构建 |

[检查脚本](../scripts/check.sh)遇非零退出即停止。多端共用生成文件；确认可停后先停开发服务，否则用独立副本，串行构建。微信命令按[快速启动](../README.md#快速启动)关闭自动打开工具。修复后从失败项复测，再重跑完整入口。检查命令不上传或发布。

Husky 生效时[提交前](../.husky/pre-commit)检查暂存文件，[提交消息](../.husky/commit-msg)执行 Commitlint；未触发的钩子不算通过。

人工复核[可读性](principles.md#代码质量)、组件职责、异步失败处理及主题适配。工具检查无法证明交互或实际呈现；不可执行的检查标为未验证。

## 自动检查与交付

- [GitHub Actions](../.github/workflows/ci.yml) 和 [Gitea Actions](../.gitea/workflows/ci.yml) 的 `uniapp-check` 只检出本仓。分支推送、目标为 `main` 的 PR 和手动触发均运行检查，失败即停。只有 `main` 推送成功后归档[构建产物](../README.md#测试与构建)，不自动部署、合并或发布。
- 工作流使用 Node 24 和 [packageManager](../package.json) 指定的 pnpm。冻结安装后串行执行[项目检查](../scripts/check.sh)和 `pnpm build:app`，核对 H5、微信与 App 各自的入口。项目选用移动端不表示必须发布所有平台；CI 编译不需要发布密钥，也不替代选中平台的发布配置检查。
- 修改入口时同步两个平台。用独立检出验证正常构建和失败阻断；确认产物路径、权限及目标分支。Gitea 须启用 Actions 并提供匹配 `ubuntu-latest` 的隔离 Linux Runner，含 Git、Bash、Node 动作运行环境及本端所需工具。不得将业务凭据、个人配置或宿主 Docker 套接字交给 PR。

## 阶段完成检查

对照[阶段清单](principles.md#阶段清单)确认：

- 所有目标和子任务各有验收证据，正常、异常及受影响的组合路径均覆盖。
- 组件、调用方与契约一致，按[组合边界](principles.md#组合边界)确认适用测试和联调通过；高影响变更另核对兼容与恢复方案。
- 已审查新增和修改内容，问题经复核关闭。本任务临时文件、进程和测试数据已按授权回收，保留共享资源。

报告实际命令、工作目录、目标、结果、未验证项及残留位置。区分命令已声明、已运行、失败、跳过与通过；本地通过不代表远端已有强制检查。不适用项写明理由；任何必要项缺证据或失败，阶段未完成。
