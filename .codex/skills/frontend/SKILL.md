---
name: frontend
description: 当前仓库的项目本地 skill 文档，用于 pnpm workspace 多应用结构下的 React 18 JS/TS/TSX 代码实现与重构，不会因落盘到仓库而自动成为 Codex 原生已安装 skill。覆盖 apps/<app>/src 下的页面组件、业务逻辑、路由、请求调用、hooks、工具函数、常量与 packages/shared 公共代码。用于用户提到“新增页面”“修改前端代码”“改 TSX 组件”“新增 React 组件”“重构前端组件”“调整 hooks 用法”“处理 useEffect/useCallback”“抽公共方法”“新增工具函数”“整理常量配置”“新增页面路由”“修改 app 源码”“修改 shared 公共逻辑”等场景；当请求重点是组件结构、事件逻辑、状态流转、接口调用、路由、工具方法、常量、TSX/TypeScript，而不是 Less/CSS/布局视觉时，优先参考此 skill。
---

# Frontend

## 目标

在当前多应用仓库中输出符合 React 18、pnpm workspace 与本地目录约束的 JS/TS/TSX 代码，优先保持简单、可复用、低副作用。

当前结构：

- 应用源码：`apps/<app>/src`
- 公共包：`packages/shared`
- 现有应用：`apps/admin`、`apps/web`

这是项目本地 skill 文档；若要成为 Codex 原生可发现 skill，需要额外安装到用户级 skills 目录。

## 执行流程

1. 先确认目标应用：
   - 用户明确给出路径或应用名时使用该 app。
   - 可从现有文件路径推断时直接推断。
   - 无法推断时再询问目标 app。
2. 检查目标 app 与 shared 的可复用位置：
   - `apps/<app>/src/pages/`
   - `apps/<app>/src/components/`
   - `apps/<app>/src/models/`
   - `apps/<app>/src/router/`
   - `packages/shared/tools/`
   - `packages/shared/request/`
   - `packages/shared/models/`
3. 应用私有页面、组件、路由与状态放对应 `apps/<app>/src`。
4. 跨应用复用的请求、工具、常量、类型、hooks 放 `packages/shared`。
5. 先复用已有页面、组件、工具方法与常量结构，再决定是否新增文件。
6. 提交前按 `references/frontend-rules.md` 自检；不要运行全量 `npm run lint`、`pnpm lint`、`yarn lint` 或 `eslint .`。

## 强制规则

- React 代码按 18.x 语法与生态实现。
- `useEffect` 只允许用于初始化执行一次或明确需要监听依赖变化的逻辑。
- 事件触发逻辑优先直接函数调用，不要为了触发执行而滥用 `useEffect`。
- 使用 `useCallback` 时，一般不监听任何东西；优先保持空依赖并通过函数调用触发。
- Promise 只有单次调用且不需要额外顺序编排、错误处理或返回值改写时，不要为了形式使用 `async/await`。
- Promise 没有明确业务错误处理需求时，不要额外添加空 `catch`、只打印日志的 `catch` 或无意义兜底。
- 同一段逻辑重复达到 3 次及以上必须拆分提取。
- 应用私有组件放 `apps/<app>/src/components/`；若已有相同功能组件，优先复用。
- 跨应用业务型公共代码放 `packages/shared/tools/common.ts`。
- 跨应用工具型公共代码放 `packages/shared/tools/utils.ts`。
- 跨应用共享常量、枚举、接口返回相关共享类型放 `packages/shared/tools/constant.ts`。
- 应用私有 model 放 `apps/<app>/src/models/`；跨应用通用 model 放 `packages/shared/models/`。
- `models` 下文件命名统一以 `use` 开头，例如 `useCommon.ts`、`useUserState.ts`。
- 新增应用私有 model 后，在对应 `apps/<app>/src/App.tsx` 的 `ModelProvider.models` 中注册。
- 使用全局 hooks 时，统一通过 `useModel` 获取。
- 使用 Antd `Form` 时，默认平铺书写 `Form.Item`，不要循环生成。
- 使用 Antd `Modal` 时，默认保留标题、关闭按钮、取消按钮、确认按钮的样式。
- 新生成代码需要添加简短注释，注释只写关键意图、边界或复杂逻辑。
- 样式相关实现遵循 `web-style` 已定义的 Less/Antd 约束。

## 目录落点

- 应用页面：`apps/<app>/src/pages/<page>/`
- 中台/后台业务页：`apps/<app>/src/pages/<domain>/<business>/index.tsx` + `index.less`
- 中台/后台二级页：`apps/<app>/src/pages/<domain>/<business>/<child>/index.tsx` + `index.less`
- 应用组件：`apps/<app>/src/components/`
- 应用 hooks/model：`apps/<app>/src/models/`
- 应用路由：`apps/<app>/src/router/`
- 共享请求：`packages/shared/request/`
- 共享业务代码：`packages/shared/tools/common.ts`
- 共享工具代码：`packages/shared/tools/utils.ts`
- 共享常量和类型：`packages/shared/tools/constant.ts`
- 共享 hooks/model：`packages/shared/models/`

## 示例

```ts
// 页面状态常量
export const PAGE_STATUS = {
  loading: { label: '加载中', value: 'loading' },
  success: { label: '成功', value: 'success' },
};
```

```ts
// 初始化查询
useEffect(() => {
  loadList();
}, []);
```

```ts
// 点击后执行查询
const handleSearch = useCallback(() => {
  loadList();
}, []);
```

## 参考

- 详细规则、拆分判断和常量示例见 `references/frontend-rules.md`。
