# GIS 肆月 · sy_Cesium

[![stars](https://img.shields.io/github/stars/siyue0422/sy_Cesium?style=social)](https://github.com/siyue0422/sy_Cesium/stargazers)
[![forks](https://img.shields.io/github/forks/siyue0422/sy_Cesium?style=social)](https://github.com/siyue0422/sy_Cesium/network/members)
[![watchers](https://img.shields.io/github/watchers/siyue0422/sy_Cesium?style=social)](https://github.com/siyue0422/sy_Cesium/watchers)

> 基于 React、TypeScript 和 Vite 搭建的 GIS 项目。首页目前展示「空间测量」分类及内容卡片，后续将逐步接入演示。

仓库地址：<https://github.com/siyue0422/sy_Cesium>

## 特性

- **首页框架**：顶部展示「GIS 肆月」品牌和 GitHub 仓库入口，左侧为分类导航，右侧为内容卡片。
- **空间测量**：目前展示面积、方位角、距离、高度和三角量测 5 张卡片，支持搜索与名称排序。
- **简洁路由**：访问首页以外的地址时返回首页。
- **响应式 Header**：顶部导航在窄屏下调整高度与间距。

## 最近更新

- **2026-12-03 · 空间测量内容区**：参照 CESIUM-TREASURE-BOX 的导航与卡片样式，加入 5 张测量卡片和对应缩略图。
- **2026-12-03 · 项目初始化**：整理首页结构，移除旧示例页、案例列表和在线编辑器，并关联 GitHub 仓库。

## 技术栈

| 类别 | 技术 |
| --- | --- |
| 前端框架 | React 18 + TypeScript |
| 构建工具 | Vite 6 |
| 路由 | React Router 6 |
| 样式 | Less |
| 图标 | Ant Design Icons |

项目已安装 Cesium 依赖；当前首页尚未加载三维场景。

## 快速开始

```bash
# 安装依赖
pnpm install

# 启动本地开发服务器
pnpm dev

# 构建生产版本
pnpm build

# 预览构建产物
pnpm preview
```

## 脚本说明

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 启动 Vite 开发服务器 |
| `pnpm build` | 生成 `dist` 构建产物 |
| `pnpm preview` | 本地预览构建产物 |
| `pnpm lint` | 运行 ESLint |
| `pnpm exec tsc --noEmit -p tsconfig.app.json` | 检查应用代码的 TypeScript 类型 |

## 目录结构

```text
.
├── src/
│   ├── layout/
│   │   ├── components/header/  # 首页顶部导航
│   │   ├── index.tsx           # 首页布局与内容区
│   │   └── measurementCases.ts # 空间测量卡片数据
│   ├── assets/measure/        # 空间测量缩略图
│   ├── router/                 # 路由配置
│   ├── App.tsx                 # 应用入口组件
│   └── main.tsx                # React 挂载入口
├── index.html
├── package.json
└── vite.config.ts
```

## 当前状态

空间测量卡片当前用于展示，演示页面尚未接入。项目目前没有登录、浏览量统计或在线编辑器。
