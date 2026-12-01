# TASK-20261202-visual-redesign：个人站视觉重构 v2.0

- 状态：待验收
- 负责人：Claude Code
- 日期：2026-12-02（Asia/Shanghai）
- 分支：dev（未提交）

## 目标

用户要求全面重做落地页视觉：具有个人特色、能体现「正在做一件很厉害的事」、图形与转场效果不设限。

## 交付物

- 设计说明：`doc/内容修改 v2.0.md`
- 新组件：`src/components/{Preloader,Cursor,Marquee,Problems,Capabilities,Leap,Work,Credentials,Cooperation,Contact,QrModal,ui}`
- 重写：`Header`、`Hero`、`About`、`Footer`、`HomePage`、`index.css`、`tailwind.config.js`、`homeContent.js/.d.ts`
- 引擎：`src/lib/orbitField.ts`、`src/lib/glyphField.ts`、`src/lib/scroll.ts`、`src/lib/hooks.ts`
- 资源：`src/assets/optimized/*.webp`、`public/favicon.svg`
- 依赖：lenis、@fontsource/noto-serif-sc、@fontsource/instrument-serif、@fontsource-variable/geist、@fontsource-variable/geist-mono

## 验证

- `npm test` 7/7 通过（新增 4 项内容契约测试）；`npm run lint` 无告警；`npm run build` 通过。
- 无头 Chrome 1440×900 与 390×844（触屏）逐章截图核对；无横向溢出；控制台 0 错误。
- 交互：导航平滑滚动、移动端菜单跳转、二维码弹窗（焦点、Esc、滚动锁恢复）均通过。
- 帧耗时：首屏轨道与能力字形 median / p95 均为 16.7ms（headless）。
- 减少动态效果：无开场、无 Lenis、粒子静态、横向长廊退化为纵向。
- 未在真实 Safari / 微信内置浏览器 / 安卓机上验证；未部署。

## 下一步

- 用户本地 `npm run dev` 人工验收；确认「关于我」新增自述的措辞。
- 验收后提交并合并发布。

## 2026-12-02 验收反馈调整（2.0.1）

- 「硬指标」横向滚动改为纵向布局；删除首屏下方跑马灯。
- 取消按章节自动切换墨 / 纸背景，改为右上角主题切换按钮（跟随系统 + 记住选择 + 圆形揭示）。
- 首屏轨道、能力粒子、作品悬停反相、合作最高能级卡片均适配两种主题。
