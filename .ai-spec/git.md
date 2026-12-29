# 移动端 Git 交付

1. 在本仓核对 `git rev-parse --show-toplevel`、`git status --short` 和 `git diff`。未跟踪文件需单独检查，不以空差异认定没有改动。
2. 获准提交时按文件选择同一目的的更改。核对 `git diff --cached` 和 `git diff --cached --check`，包括依赖声明、锁文件和新增文件，按[验证要求](verification.md)检查后再提交。
3. 提交说明遵循 [Commitlint 配置](../.commitlintrc.cjs)，说明目的、兼容范围和验证结果。检查 [Husky 的暂存检查](../.husky/pre-commit) 自动修复后的暂存内容；钩子失败要修复后重试，不关闭规则或绕过钩子。
4. 独立维护本仓历史。推送前确认远端归属，不向脚手架上游推送。配套交付时核对参与交付的仓库及其目标提交、标签和兼容关系；执行权限见[依据与授权](principles.md#依据与授权)。

## 流水线边界

从模板派生时先确认目标远端和默认分支，同时核对两份工作流的分支过滤、归档条件和产物路径。未使用的平台无需配置 Runner。提交配置不等于启用 Actions 或更改分支保护；若需阻止失败的 PR 合并，仓库管理员须在首次运行后将实际检查设为必需。

## 许可与交付范围

自有代码的许可与署名以本仓 [LICENSE](../LICENSE) 为准。第三方声明单列在 [THIRD_PARTY_NOTICES](../THIRD_PARTY_NOTICES)，保留依赖及资源自带的声明。源码交付覆盖补丁、组件声明、生成源、测试、锁文件及许可。核对[离线资源处理](../vite-plugins/app-offline-notices.ts)，不要把依赖许可替换成本项目署名。本地构建或生成源码包不等于发布。
