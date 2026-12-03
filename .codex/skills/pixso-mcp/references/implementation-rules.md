# Pixso MCP 实现规则

## 仓库锚点

- 应用入口：`apps/<app>/src/App.tsx`
- 应用全局样式：`apps/<app>/src/index.less`
- 页面目录：`apps/<app>/src/pages/`
- 应用素材目录：`apps/<app>/src/assets/`
- 公共 Less mixin：`packages/shared/styles/mixin.less`
- 共享全局样式：`packages/shared/styles/global.less`
- 跨应用 public 静态资源：`public/`

## 目标应用判断

- 用户路径包含 `apps/admin`、`apps/web` 或其他 `apps/<app>` 时，以路径为准。
- 用户只说“admin”“web”等应用名时，落到对应 app。
- 用户没有说明且无法从上下文推断时，先询问目标 app。

## 页面与样式规则

### 1. Less 结构

- 为每个页面保留一个根类，命名形如 `.home-page`、`.goods-list-page`。
- 所有子元素样式必须嵌套在该根类下面。
- Less 文件不允许平铺多个同级业务类，不允许脱离根类直接写局部标签样式。
- Less 嵌套层级必须与最终 TSX/HTML 的实际父子结构一致。

推荐写法：

```less
.goods-list-page {
  min-height: 100%;

  .filter-bar {
    display: flex;
    gap: 12px;
  }

  .goods-card {
    padding: 16px;

    .card-title {
      font-size: 16px;
      font-weight: 600;
    }
  }
}
```

### 2. 类名规范

- 类名必须使用 `-` 拼接的 kebab-case。
- 单个类名最多 3 个名词。
- 超出时必须压缩次要词，不要继续堆长前缀。

推荐：

- `user-card`
- `user-card-title`
- `order-stat-tab`
- `order-stat-hd`

### 3. 全局样式边界

`packages/shared/styles/global.less` 已有全局 reset，并由各 app 的 `src/index.less` 引入。因此：

- 不要再次写全局 reset。
- 不要把盒模型改回 `content-box`。
- 不要凭空补默认 `margin`、`padding`。

### 4. 字体规则

- 禁止出现任何 `font-family`。
- 禁止出现任何 `line-height`。
- 如设计稿有字体要求，仅保留字号、字重、字色等可落地信息。

### 5. 标签语义约束

- 不使用 `h1`、`h2`、`h3`、`h4`、`h5`、`h6` 来还原设计稿标题。
- 设计稿中的页面标题、副标题、卡片标题、字段标题统一使用 `span` 或 `p`，并通过类名控制视觉层级。

### 6. 布局规则

- 默认使用 `display: flex` 处理布局。
- 只有明确存在二维网格排布需求时，才使用 `display: grid`。

## Antd 使用规则

### 优先复用基础组件

可直接优先选择：

- `Button`
- `Input`
- `InputNumber`
- `Select`
- `DatePicker`
- `Tabs`
- `Table`
- `Tag`
- `Modal`
- `Form`
- `Pagination`

### 判断全局还是局部

app 级全局样式进入对应 `apps/<app>/src/App.tsx` 中统一入口：

```tsx
<ConfigProvider theme={{ token: {} }} />
```

局部样式留在页面根类下，不要污染全局 token。

## 公共 Less 规则

- 优先复用 `packages/shared/styles/mixin.less`。
- 已有 mixin 能覆盖需求时，不要重复造一个语义相同的方法。
- 若确实是跨页面或跨 app 复用的 Less 能力，可以补充进 `packages/shared/styles/mixin.less`。

当前特别有用的能力：

- `.mixin-hiddenScrollbar()`
- `.mixin-defaultScrollbar()`
- `.mixin-oneRowOmit()`
- `.mixin-doubleRowOmit()`
- `.mixin-shadow()`

## 滚动条规则

- 默认隐藏滚动条。
- 可滚动容器优先使用 `.mixin-hiddenScrollbar()`。
- 只有设计稿明确要求展示滚动条时，才使用 `.mixin-defaultScrollbar()` 或单独补充样式。

## 切图与素材规则

### 下载位置

- 应用私有素材默认放入 `apps/<app>/src/assets/`。
- 跨应用直接复用的静态 public 资源放入根 `public/`。
- 只有必须以 URL 静态公共资源方式暴露时，才考虑 `public/`。

### 文件压缩

- 下载后先压缩。
- 优先根据素材类型选择更合适格式：
  - 图标/线稿：`svg`
  - 位图大图：`webp`
  - 需要透明背景时：`png`
  - 非必要不要保留超大原图

### 命名规范

- 文件名表达真实用途，不用 `切图1.png`、`image.png`、`banner-new-final.png`。
- 推荐格式：`模块-用途[-状态].扩展名`

推荐：

- `login-banner.webp`
- `goods-empty-state.png`
- `user-center-bg.png`
- `order-success-icon.svg`

## 交付前自检

- 是否确认目标 app。
- 页面样式是否只有一个页面根类。
- 是否保持嵌套结构，且所有子块都挂在页面根类下。
- Less 嵌套层级是否与 TSX/HTML 结构一致。
- 类名是否全部使用 `-` 拼接的 kebab-case。
- 是否存在超过 3 个名词的超长类名。
- 是否出现 `font-family`。
- 是否出现 `line-height`。
- 是否使用了 `h1`、`h2`、`h3` 等标题标签。
- 布局是否默认使用 `display: flex`，仅在必要时使用 `display: grid`。
- 是否误改全局 reset。
- 是否把全局视觉问题错误地写进页面局部样式。
- 是否优先复用了 Antd 与 `packages/shared/styles/mixin.less`。
- 是否默认隐藏滚动条。
- 切图是否已压缩并放进正确资源目录，命名是否语义化。
