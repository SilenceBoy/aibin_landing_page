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

## 2026-12-03 视觉统一为课件风格（2.1）

- 按用户要求，参照课件《公司 AI 基础认知》的视觉语言重做全站样式：夜空底色、按章节变色的大气光、Token 粒子场（「？」「✓」成形）、暗角与颗粒、HUD 面板、青 / 琥珀语义色、章节卡开场、底部章节进度。
- 主题默认夜色；思源宋体规则异步加载（阻塞 CSS 412 KB → 45 KB）。
- 验证：`npm test` 7/7、lint、build 通过；无头 Chrome 桌面 / 移动、夜 / 昼截图核对，无横向溢出，控制台 0 错误，帧耗时 16.7 ms。未提交。

## 2026-12-03 首屏人像缩小并对齐版心

- 反馈：首屏右侧人像过大、与下方内容边界不一致。
- 人像改放进与正文相同的内容框：肩膀右缘对齐版心右线（与「预约沟通」右缘一致），底缘对齐数据行底边；桌面高度 92% → 72% 屏高（上限 720px），笔记本 66%。
- 手机上人像高度按真实版面计算：从按钮下方 16px 起到数据行底边止，不再压住按钮；矮屏手机省掉与页眉重复的身份行。
- 「我的做法」提示条只在高度 ≥ 880px 的大屏显示，保证 1280×800、1366×768、1024×768 等首屏数据行完整可见；去掉与人像重叠的「Scroll」提示。
- 验证：8 种尺寸实测肩膀与版心偏差 0px、人像底缘与数据行偏差 0px、数据行均在首屏内；`npm test` 7/7、lint、build 通过。
- 追加（同日）：用户希望人像再小一点、往上挪。大屏（≥1024）改为发顶与主标题顶端齐平，高度取「标题顶 → 数据行分隔线」的 85%（上限 640px），底部渐隐悬空；1440×900 下 648 → 533px。8 种尺寸实测发顶与标题顶偏差 ≤1px、肩膀与版心偏差 0px；平板、手机布局不变。dist 已重新构建。

## 2026-12-03 首屏人像改为轨道中心（2.2）

- 用户对比 4 种备选后选定「轨道中心」：圆形头像为琥珀色中心，青色轨道环绕，大屏附姓名与四个能力标签；平板 / 手机自适应。
- 删除抠图人像、预览开关与其余 3 种方案代码；新增 `HeroNucleus.tsx`、`optimized/avatar.webp`。
- 验证：9 种尺寸 × 主题实测头像 / 标签不与按钮、数据行重叠，标签不出版心，数据行均在首屏内，无横向溢出，控制台 0 错误；`npm test` 7/7、lint、build 通过。未提交。
