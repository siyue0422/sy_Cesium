---
name: pixso-mcp
description: 当前仓库的项目本地 skill 文档，使用 Pixso MCP 读取设计稿、节点、标注、切图与样式信息，并在 pnpm workspace 多应用结构下落地为 React + Less 页面实现，不会因落盘到仓库而自动成为 Codex 原生已安装 skill。用于用户提到“Pixso MCP”“Pixso 设计稿还原”“按设计稿开发页面”“根据设计稿生成前端页面”“下载切图并接入页面”“把 Pixso 页面做成 React 页面”等场景；当用户消息中直接提供包含 pixso、pixso.cn、app.pixso.cn 或明显属于 Pixso 设计稿分享页的链接时，也优先参考此 skill。强制遵循当前仓库前端约束：页面落到 apps/<app>/src/pages，页面样式必须使用 Less，每页仅一个根类且必须嵌套，Less 嵌套层级必须与最终 TSX/HTML 父子结构一致，类名必须使用 - 拼接且单个类名最多 3 个名词，禁止 font-family，禁止 line-height，默认使用 display: flex，切图默认放入 apps/<app>/src/assets，跨应用 public 资源放根 public/。
---

# Pixso MCP

## 目标

基于 Pixso MCP 提取设计信息，并在目标应用的 `apps/<app>/src` 中实现可维护的页面代码。

先复用现有工程能力，再落地最小必要代码，不额外引入新的样式体系或无关抽象。

## 执行流程

1. 先确认目标 app；无法从路径、页面归属或用户描述推断时再询问。
2. 使用 Pixso MCP 读取页面结构、尺寸、间距、颜色、状态、素材与交互层级。
3. 检查目标 app 与 shared 约束：
   - `apps/<app>/src/App.tsx`
   - `apps/<app>/src/index.less`
   - `packages/shared/styles/mixin.less`
   - `packages/shared/styles/global.less`
4. 判断页面哪些部分可直接使用 Antd 基础组件，哪些部分需要补充局部 Less。
5. 为每个页面创建或更新对应 `index.tsx` 与 `index.less`，确保 Less 以页面根类包裹，并按最终 TSX/HTML 父子结构保持嵌套。
6. 若需要切图，先压缩，再放入 `apps/<app>/src/assets/`；跨应用 public 静态资源放根 `public/`。
7. 提交前按 `references/implementation-rules.md` 自检。

## 强制约束

- 使用 `.less` 作为页面样式文件；不要改用 CSS Modules、styled-components、Tailwind 或内联大段样式。
- 每个页面样式文件只保留一个页面级根类，例如 `.home-page`、`.user-center-page`。
- Less 嵌套层级必须与最终 TSX/HTML 的实际父子结构一致。
- 类名必须统一使用 `-` 拼接的 kebab-case，单个类名最多保留 3 个名词。
- 不写任何 `font-family`。
- 不写任何 `line-height`。
- 不使用 `h1`、`h2`、`h3`、`h4`、`h5`、`h6` 作为标题标签。
- 布局默认使用 `display: flex`；只有明确存在二维网格排布需求时，才使用 `display: grid`。
- 共享全局 reset 已在 `packages/shared/styles/global.less` 定义，不要重复重置。
- 基础组件优先使用 Antd；如果改的是 app 级通用视觉规则，优先修改对应 `apps/<app>/src/App.tsx` 中统一主题。
- 仅对局部特定样式使用页面类名做覆盖，不要把全局 token 改动塞进页面 Less。
- 滚动条默认隐藏；优先复用 `packages/shared/styles/mixin.less` 中的 `.mixin-hiddenScrollbar()`。
- 需要素材时，优先下载压缩后的文件并存入 `apps/<app>/src/assets/`，文件名必须表达真实用途。

## 实现准则

- 先还原信息架构，再按最终 React DOM 结构整理 Less，最后补视觉细节。
- 优先复用 Antd 的 `Button`、`Input`、`Select`、`Tabs`、`Table`、`Modal`、`Form` 等基础能力。
- 判断样式归属：
  - app 级全局复用：进入对应 app 的 `ConfigProvider.theme`
  - 页面局部：留在对应页面 `index.less`
  - 跨页面或跨 app Less 能力：补充到 `packages/shared/styles/mixin.less`
- 保持 KISS：只实现设计稿当前需要的结构和状态，不预埋未来未确认变体。
- 保持 DRY：相同视觉块先抽象成组件或 mixin，再复制第二次。

## Less 示例

```less
.order-list-page {
  padding: 24px;

  .page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .header-title {
    font-size: 20px;
    font-weight: 600;
  }

  .table-wrap {
    overflow: auto;
    .mixin-hiddenScrollbar();
  }
}
```

## 参考

- 详细规则、自检清单与命名示例见 `references/implementation-rules.md`。
