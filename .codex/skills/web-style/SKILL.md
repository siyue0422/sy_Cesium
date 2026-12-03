---
name: web-style
description: 当前仓库的项目本地 skill 文档，用于 pnpm workspace 多应用结构下 React 页面 Less/CSS 样式实现、修改或重构，输出符合当前仓库全局样式约束的页面视觉代码，不会因落盘到仓库而自动成为 Codex 原生已安装 skill。用于用户提到“写页面样式”“补 less/css 样式”“写页面布局”“还原设计稿样式”“优化前端视觉”“调整页面间距/颜色/圆角/阴影”“修改 class 名样式”“改 Antd 组件样式”“改 theme token”“抽取公共样式”“新增页面样式文件”“重写页面 less”“处理滚动区域样式”等场景；当请求重点是 Less、CSS、class、布局、页面视觉、主题 token、间距、颜色、圆角、阴影、滚动区域，而不是 JS/TS/TSX 逻辑、hooks、请求、路由、状态管理时，优先参考此 skill。
---

# Web Style

## 目标

在 `apps/<app>/src` 与 `packages/shared/styles` 中创建或修改页面样式时，优先输出可维护、可复用、边界清晰的 Less 实现。

当前结构：

- 应用页面样式：`apps/<app>/src/pages/**/index.less`
- 应用全局样式入口：`apps/<app>/src/index.less`
- 应用主题入口：`apps/<app>/src/App.tsx`
- 公共 Less 能力：`packages/shared/styles/mixin.less`
- 共享全局样式：`packages/shared/styles/global.less`

## 执行流程

1. 先确认目标 app；无法从路径或上下文推断时再询问。
2. 检查目标 app 与 shared 的样式入口：
   - `apps/<app>/src/App.tsx`
   - `apps/<app>/src/index.less`
   - `packages/shared/styles/mixin.less`
   - `packages/shared/styles/global.less`
3. 判断当前需求属于：
   - 应用全局通用视觉：进入对应 app 的 `ConfigProvider.theme`
   - 页面局部结构与视觉：写到对应页面 `index.less`
   - 跨应用通用 Less 能力：补到 `packages/shared/styles/mixin.less`
4. 页面样式统一以单一根类包裹，内部按 TSX/HTML 实际父子结构嵌套。
5. 基础交互与结构优先复用 Antd 组件，只对必要部分做局部覆盖。
6. 提交前按 `references/style-rules.md` 自检。

## 强制规则

- 样式文件必须使用 `.less`。
- 每个页面样式文件必须只有一个页面级最大根类，例如 `.home-page`、`.user-center-page`。
- Less 文件必须保持嵌套结构，子块必须全部挂在页面根类下。
- Less 嵌套层级必须与 TSX/HTML 的实际父子结构一致。
- 类名必须使用 `-` 拼接的 kebab-case。
- 单个类名最多 3 个名词；超过时必须压缩次要词。
- 禁止出现任何 `font-family`。
- 禁止出现任何 `line-height`。
- 禁止使用 `h1`、`h2`、`h3`、`h4`、`h5`、`h6` 作为标题展示标签。
- 布局默认使用 `display: flex`；只有明确存在二维网格排布需求时，才使用 `display: grid`。
- 基础组件优先使用 Antd。
- 若样式影响多个页面或属于设计系统 token，优先改对应 app 的 `ConfigProvider.theme`。
- 若样式只影响当前页面或局部业务块，直接在页面根类下追加类名修改。
- 共享全局 reset 已在 `packages/shared/styles/global.less` 定义；不要重复声明全局 reset。
- 公共 mixin 优先复用 `packages/shared/styles/mixin.less`。
- 滚动条默认隐藏；可滚动容器优先复用隐藏滚动条 mixin。
- 若任务核心是 Less/CSS、class、页面布局视觉、Antd 主题与样式覆盖，优先使用本 skill。
- 若任务核心是 JS/TS/TSX、hooks、路由、请求、状态与工具逻辑，转交 `frontend`。

## 实现准则

- 先做页面结构，再按 TSX/HTML 父子结构组织 Less，最后补视觉细节。
- 相同视觉块重复出现时，优先抽公共组件或公共 mixin。
- 不为未被需求明确要求的状态、主题或响应式分支预留复杂实现。
- 优先用 Antd 完成表单、列表、弹窗、按钮、分页、标签等基础能力。
- 页面样式命名保持短、准、稳定，不引入冗长前缀。

## Less 示例

```less
.goods-list-page {
  padding: 24px;

  .filter-bar {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .goods-card {
    padding: 16px;
    border-radius: 12px;

    .card-title {
      font-size: 16px;
      font-weight: 600;
    }
  }

  .table-wrap {
    overflow: auto;
    .mixin-hiddenScrollbar();
  }
}
```

## 参考

- 详细规则、自检清单与命名示例见 `references/style-rules.md`。
