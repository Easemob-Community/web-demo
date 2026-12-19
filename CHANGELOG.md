# 变更日志（CHANGELOG）

## [0.1.3] - 2026-12-19

- **修改人**：dujiepeng
- **修改时间**：2026-12-19
- **修改版本**：0.1.3
- **修改内容**：
  - 在 `kit-setup.ts` 监听 `flow.completed` 事件，好友申请发送与建群完成后弹出宿主 Toast 提示。

## [0.1.2] - 2026-12-19

- **修改人**：dujiepeng
- **修改时间**：2026-12-19
- **修改版本**：0.1.2
- **修改内容**：
  - 将当前登录用户 `loggedInUser` 传入 `KitHost` 的 `currentUser` 属性，适配新版桌面端左侧深色 Rail 头像显示。

## [0.1.1] - 2026-12-19

- **修改人**：dujiepeng
- **修改时间**：2026-12-19
- **修改版本**：0.1.1
- **修改内容**：
  - 改造 `web-demo` 为 Vue 3 + Vite + TypeScript 应用，本地接入 `@emkit/vue` 与 `easemob-websdk` 5.x。
  - 新增 `src/api.ts` 对接 `server-demo` 注册、登录与环信 IM Token 续签接口。
  - 新增 `src/kit-setup.ts` 演示 `defaultKit.setup`、自定义加号面板按钮（红包/投票/收藏）、`feature.unavailable`（“下期见”）等事件监听及 `contact.searchUser` 覆写，并提供离线预览模式。
  - 新增 `src/App.vue` 支持布局切换（自适应/桌面三栏/移动单栏）、亮暗主题切换与全局 Toast 容器。
  - 通过 `tsc --noEmit && vite build` 生产构建验证。
