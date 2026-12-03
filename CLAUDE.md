# GIS 肆月

当前项目只保留首页。入口为 `src/main.tsx`，`src/App.tsx` 挂载路由；`src/router/index.tsx` 将 `/` 指向 `src/layout/index.tsx`，其他地址返回首页。

首页由顶部 Header 和空白主体区域组成。Header 位于 `src/layout/components/header/`，包含项目名称和指向 `https://github.com/siyue0422/sy_Cesium` 的 Git 图标。

旧示例页、案例树、卡片列表和在线编辑器已移除。新增首页内容时从 `src/layout/index.tsx` 开始。
