# 滚动分页

[useScroll](useScroll.ts) 接收 `fetchData(page, pageSize)`，返回当前页数组；默认每页 10 条，挂载时刷新。列表由 `list` 提供，状态看 `loading`、`finished` 和 `error`。

下拉触发 `refresh()`，触底触发 `loadMore()`。已有 z-paging 的页面使用组件自身的分页机制，避免重复请求。
