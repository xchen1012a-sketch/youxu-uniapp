# 构建插件

插件在 [Vite 配置](../vite.config.ts) 中注册。原生资源复制默认关闭。

- [本地组件类型](local-component-types.ts)：按 `src/components` 生成本地类型声明，新增或删除组件后自动同步。运行时由 easycom 和组件解析器加载。
- [App 离线说明](app-offline-notices.ts)：生产构建中将图表许可链接换成对应版本的完整许可，移除自动化运行库错误文案中的外部帮助链接。
- [资源复制](copy-native-resources.ts)：App 端按需启用 `VITE_COPY_NATIVE_RES_ENABLE=true`，核对来源目录、目标路径和实际复制内容。
- [清单同步](sync-manifest-plugins.ts)：构建时同步 App 插件配置。配置来源是[应用清单](../manifest.config.ts)，不要直接修改生成文件。

接入原生插件前检查平台支持和必要权限；构建后核对 App 产物并用对应设备验证。
