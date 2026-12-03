# Web Style 规则参考

## 仓库锚点

- 应用主题入口：`apps/<app>/src/App.tsx`
- 应用全局样式入口：`apps/<app>/src/index.less`
- 页面目录：`apps/<app>/src/pages/`
- 公共 Less mixin：`packages/shared/styles/mixin.less`
- 共享全局样式：`packages/shared/styles/global.less`

## 目标应用判断

- 用户路径包含 `apps/admin`、`apps/web` 或其他 `apps/<app>` 时，以路径为准。
- 用户只说“admin”“web”等应用名时，落到对应 app。
- 用户没有说明且无法从上下文推断时，先询问目标 app。

## Less 规则

### 页面根类

- 每个页面样式文件只能有一个页面级根类。
- 所有子元素样式必须嵌套在根类下。
- Less 文件不允许平铺多个同级业务类，不允许脱离根类直接写局部标签样式。
- 不要把页面样式直接写成全局类或标签选择器。
- Less 嵌套层级必须与 TSX/HTML 的实际父子结构一致。

推荐：

```less
.user-center-page {
  min-height: 100%;

  .page-header {
    display: flex;
    align-items: center;
  }

  .user-card {
    padding: 16px;
  }
}
```

避免：

```less
.page-root {
  .data-center {}
  .data-card {}
  .card-value {}
  .card-number {}
}
```

### 类名命名

- 类名必须使用 `-` 拼接的 kebab-case。
- 单个类名最多 3 个名词。
- 超过时必须压缩次要词，不继续叠长前缀。

推荐：

- `user-card`
- `user-card-hd`
- `order-stat-tab`
- `goods-list-page`

避免：

- `user-profile-content-header-title`
- `page-wrapper-left-content-container`

### 字体

- 禁止使用 `font-family`。
- 禁止使用 `line-height`。
- 仅保留字号、字重、颜色等必要信息。

### 标签语义约束

- 禁止使用 `h1`、`h2`、`h3`、`h4`、`h5`、`h6` 直接承载标题视觉。
- 标题、区块名、字段名等文本统一使用 `span` 或 `p`，再通过类名控制字号、字重与颜色。

### 布局方式

- 默认使用 `display: flex` 处理布局。
- 只有明确存在二维网格排布需求时，才使用 `display: grid`。

## 全局边界

`packages/shared/styles/global.less` 已定义全局 reset，并由各 app 的 `src/index.less` 引入。因此：

- 不要再次写全局 reset。
- 不要把盒模型改成 `content-box`。
- 不要给标签补默认 margin、padding。
- app 私有全局样式只写到对应 `apps/<app>/src/index.less`。

## Antd 与主题规则

### 优先用 Antd

优先使用：

- `Button`
- `Input`
- `Select`
- `Tabs`
- `Table`
- `Modal`
- `Form`
- `Tag`
- `Pagination`

### 判断改 theme 还是改页面类

进入对应 app 的 `ConfigProvider.theme`：

- 主色
- 圆角
- 通用字号层级
- 通用按钮或输入框 token

保留在页面 Less：

- 单页卡片布局
- 页面局部背景
- 当前业务块的间距和定位
- 局部特殊状态

## mixin 规则

- 优先复用 `packages/shared/styles/mixin.less`。
- 现有 mixin 足够时，不重复声明同义能力。
- 只有跨页面或跨 app 复用成立时，才补充新的公共 mixin。

当前优先复用：

- `.mixin-hiddenScrollbar()`
- `.mixin-defaultScrollbar()`
- `.mixin-oneRowOmit()`
- `.mixin-doubleRowOmit()`
- `.mixin-shadow()`

## 滚动条

- 默认隐藏滚动条。
- 可滚动容器优先使用 `.mixin-hiddenScrollbar()`。
- 除非需求明确要求展示滚动条，否则不要打开默认滚动条样式。

## 自检清单

- 是否使用 `.less`。
- 是否落到正确 app 的页面样式或 `packages/shared/styles`。
- 是否只有一个页面根类。
- 是否保持嵌套结构，且所有子块都挂在根类下。
- Less 嵌套层级是否与 TSX/HTML 结构一致。
- 类名是否全部使用 `-` 拼接的 kebab-case。
- 是否存在超过 3 个名词的长类名。
- 是否出现 `font-family`。
- 是否出现 `line-height`。
- 是否使用了 `h1`、`h2`、`h3` 等标题标签。
- 布局是否默认使用 `display: flex`，仅在必要时使用 `display: grid`。
- 是否误改全局 reset 或盒模型。
- 是否把全局问题错误写到页面局部。
- 是否优先复用 Antd 与 `packages/shared/styles/mixin.less`。
- 是否默认隐藏滚动条。
