# 首页布局

`index.tsx` 渲染顶部 Header、左侧单分类导航和右侧空间测量卡片；`index.less` 管理布局与卡片样式，`measurementCases.ts` 提供卡片数据。

`components/header/` 包含项目名称和 Git 图标。当前 5 张卡片没有演示页面或 `/example` 路由。

页面 Less 以单一根类包裹，并按 TSX 的父子结构嵌套样式。Header 样式在 `components/header/index.less` 中维护。
