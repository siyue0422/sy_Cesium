# Frontend 规则参考

## 适用范围

- 仅在当前仓库的 `apps/<app>/src` 或 `packages/shared` 中创建、生成、修改或重构 JS/TS/TSX 代码时使用。
- 应用私有代码进入对应 app，跨应用复用代码进入 `packages/shared`。
- 这是项目本地参考 skill，不代表已被 Codex 原生安装。

## React 版本

- 使用 React 18.x 代码风格与 API。
- 保持与当前 workspace package 中的 React 版本声明一致。

## 目标应用判断

- 用户路径包含 `apps/admin`、`apps/web` 或其他 `apps/<app>` 时，以路径为准。
- 用户只说“admin”“web”等应用名时，落到对应 app。
- 用户没有说明且无法从上下文推断时，先询问目标 app。
- 不要把页面、路由、应用私有 hook 写到仓库根目录或其他 app。

## Hook 规则

### `useEffect`

只在以下场景使用：

- 页面初始化执行一次
- 明确要监听依赖变化

避免：

- 用 `useEffect` 代替普通函数调用
- 因为按钮点击、表单提交、显式事件触发而包一层 `useEffect`

推荐：

```ts
useEffect(() => {
  loadDetail();
}, []);
```

若逻辑由点击、提交、切换等动作触发，直接调用函数。

### `useCallback`

- 一般不监听任何东西，优先使用空依赖数组。
- 主要目标是稳定函数引用，而不是承载复杂依赖关系。
- 若函数依赖过多，优先回退到普通函数或调整数据流。

推荐：

```ts
const handleRefresh = useCallback(() => {
  loadList();
}, []);
```

## Promise 规则

- 单 Promise 场景优先直接返回 Promise，或按已有调用链继续链式处理。
- 只有需要顺序编排、统一错误处理、返回值改写或明确业务兜底时，才引入 `async/await` 或 `catch`。
- 不要添加空 `catch`、只打印日志的 `catch` 或无意义兜底。

推荐：

```ts
const loadDetail = () => fetchDetail(id);
```

## 拆分规则

### 重复 3 次及以上

- 同一逻辑、格式化、映射、校验、构造参数等代码重复达到 3 次及以上，必须抽离。

### 应用私有与跨应用复用

- 应用私有业务逻辑：`apps/<app>/src/tools/` 或就近放在页面目录。
- 跨应用业务型公共代码：`packages/shared/tools/common.ts`。
- 跨应用工具型公共代码：`packages/shared/tools/utils.ts`。
- 跨应用常量、枚举、接口共享类型：`packages/shared/tools/constant.ts`。
- 跨应用请求封装：`packages/shared/request/`。

## 展示性质列表规则

- 页面中的信息展示列表、资料卡字段列表、详情字段列表等“只读展示型列表”，优先使用字段配置数组驱动渲染。
- 字段项优先包含 `label`、`value`、`render(value, record, index)`。
- `render` 负责格式化、兜底值和特殊展示，不负责外围通用样式。
- 通用展示样式统一放在 `map` 循环里包裹，避免每个 `render` 重复写相同 class。

## Antd Form 规则

- 使用 Antd `Form` 时，不要通过数组 `map`、配置驱动或循环批量创建 `Form.Item`。
- 表单项必须直接平铺写出，保持每个字段的名称、校验、占位文案和差异逻辑清晰可见。
- 只有在用户明确要求做动态表单生成时，才允许使用循环或配置式创建。

## Antd Modal 规则

- 使用 Antd `Modal` 时，默认保留其标题、关闭按钮、取消按钮、确认按钮的默认样式。
- 不要自定义 Modal 头部来替代默认标题和关闭按钮。
- 只有用户明确要求修改这些区域时，才允许定制对应样式或结构。

## 中台/后台目录规则

- 中台/后台管理系统页面必须按“业务目录 + 子业务目录”组织。
- 业务目录下必须保留 `index.tsx` 和 `index.less`。
- 详情、创建、编辑、列表、配置等二级页面必须在业务目录下创建对应子目录。
- 业务入口 `index.tsx` 负责承接路由层级，必须使用 React `Outlet`。

推荐目录：

```text
apps/admin/src/pages/order/
  index.tsx
  index.less
  detail/
    index.tsx
    index.less
  edit/
    index.tsx
    index.less
```

## 中台/后台路由规则

- 中台/后台业务路由必须使用嵌套路由结构。
- 外层业务路由统一写成 `{ path: '', element: '', children: [] }` 形式。
- 详情、增删改查等子路由统一写到 `children` 中，不要平铺在同层。

## 全局 hooks/model 规则

- 应用私有 model 放 `apps/<app>/src/models/`。
- 跨应用通用 model 放 `packages/shared/models/`。
- 文件命名统一以 `use` 开头，例如 `useCommon.ts`、`useUser.ts`、`useUserState.ts`。
- 新增应用私有 model 后，在对应 `apps/<app>/src/App.tsx` 中完成注册。
- 若应用 model 需要扩展 shared model，先调用 shared model，再合并返回，避免在 return 展开中直接调用 hook。

推荐流程：

1. 在 `apps/<app>/src/models/` 下创建一个以 `use` 开头命名的全局 hook 文件。
2. 在 `apps/<app>/src/App.tsx` 中引入对应 hook。
3. 在 `ModelProvider` 的 `models` 中添加对应项。

示例：

```ts
import useCommon from '@/models/useCommon';

<ModelProvider
  models={{
    useCommon,
  }}
>
```

页面或组件中使用全局 hooks 时，统一通过 `useModel` 获取：

```ts
import { useModel } from '@deepinnet/model-context';

const { name } = useModel('useCommon');
```

## 常量规则

- 页面内仅当前场景使用的静态文案，不需要机械抽到共享常量。
- 只有跨应用复用、多页面复用、接口强相关或枚举语义稳定的定义，才进入 `packages/shared/tools/constant.ts`。
- 应用内只复用的常量可放到对应 app 的就近目录或 `apps/<app>/src/tools/constant.ts`。
- 运行时常量名称使用大写加 `_`，最多 3 个名词；类型定义使用 PascalCase。

推荐：

- `USER_TYPE`
- `PAGE_STATUS`
- `ORDER_TAB`
- `UserTypeItem`
- `OrderStatusItem`

## 注释规则

- 生成代码需要添加简单注释。
- 注释只说明关键目的、步骤或边界。
- 不写无信息量注释，例如“定义变量”“调用方法”。

## 验证规则

- 不要运行全量 lint，例如 `npm run lint`、`pnpm lint`、`yarn lint`、`eslint .`。
- 如需 lint，只对本次已修改文件运行定向检查。
- 多个已修改文件需要检查时，使用显式文件列表，例如 `pnpm exec eslint "apps/admin/src/a.tsx" "packages/shared/tools/utils.ts"`。

## 自检清单

- 是否落到正确 app 的 `apps/<app>/src` 或 `packages/shared`。
- 是否避免运行全量 lint，且只对本次已修改文件执行定向检查。
- 是否使用 React 18.x 风格。
- 是否只在初始化或监听场景使用 `useEffect`。
- 是否把事件驱动逻辑直接改成函数调用。
- 是否谨慎使用 `useCallback`，且一般不监听依赖。
- 是否避免单 Promise 场景滥用 `async/await`。
- 是否将重复达到 3 次的代码抽离。
- 是否把跨应用公共逻辑放入 `packages/shared`。
- 应用私有 model 是否放在 `apps/<app>/src/models/`。
- 新增 model 后是否已在对应 `App.tsx` 的 `ModelProvider.models` 中注册。
- 页面取用全局 model 时是否使用 `useModel('useCommon')`。
- 是否只把共享状态、共享类型或接口相关共享定义放入 `packages/shared/tools/constant.ts`。
- 展示性质列表是否优先使用字段配置数组 + `render(value, record, index)` 驱动渲染。
- 使用 Antd `Form` 时是否直接平铺写出 `Form.Item`。
- 使用 Antd `Modal` 时是否保留了标题、关闭按钮和默认 footer 按钮样式。
- 中台/后台页面是否使用“业务目录 + 子业务目录”结构。
- 中台/后台业务入口是否使用 `Outlet`。
- 常量名是否符合大写下划线规则。
- 类型名是否符合 PascalCase 规则。
- 是否添加了简短有效注释。
