# 路由和登录

[路由配置](config.ts)默认需要登录，微信小程序也复用登录页。登录路径为 `/pages-core/auth/login`。公开页在页面的 `definePage` 声明 `excludeLoginPath: true`，固定例外再看 `EXCLUDE_LOGIN_PATH_LIST`。

[路由拦截器](interceptor.ts)处理跳转、登录回跳和找不到页面的情况；[应用入口](../App.vue)处理首次进入和回到前台。底部导航页用 `uni.switchTab`，其余按历史栈选择跳转方式。登录校验和菜单可见性不替代后端授权。

修改后核对未登录直达、登录后原路径和参数、无效地址、已登录进入登录页，以及从系统页面返回时当前页与导航高亮。
