# Bin哥个人门面 Landing Page

这是 Bin哥的个人主页，用于展示 AI 应用实践、AI 全栈落地、内容增长和多模态商业表达能力。页面核心目标是作为个人门面，让访问者快速理解：

- 我是谁
- 我能解决什么问题
- 我有哪些可验证的能力和项目经验
- 可以通过哪些方式合作

当前视觉方向（v2.1）是「**跃迁 · 夜空 HUD**」：与课件《公司 AI 基础认知》同一套视觉语言——深夜蓝底色、随章节变色的大气光、全站漂浮的 Token 粒子场、带定位角标的 HUD 面板；青色代表 AI，琥珀代表人的判断与结果。母题仍是品牌词「AI 跃迁」：电子在能级之间跃迁。默认夜色主题，右上角可切换昼色并记住选择。详见 [doc/内容修改 v2.0.md](doc/内容修改%20v2.0.md)。

## 技术栈

- React 19 + TypeScript + Vite
- Tailwind CSS（布局）+ 自定义 CSS 设计令牌（`src/index.css`）
- Framer Motion（入场、滚动联动）
- Lenis（顺滑滚动）
- Canvas 2D（首屏轨道场、能力字形粒子，均为手写引擎，无 WebGL 依赖）
- Fontsource 自托管字体：思源宋体 Noto Serif SC（400 / 700 / 900，异步加载）、Geist、JetBrains Mono（不依赖 Google Fonts，中国大陆可正常加载）

## 本地运行

需要 Node.js 18+ 与 npm。

```sh
npm install
npm run dev
```

默认访问地址：`http://localhost:5173`

## 常用命令

```sh
npm test        # 首页内容配置测试
npm run lint    # ESLint
npm run build   # TypeScript 编译 + 生产构建
npm run preview # 预览生产构建
```

## 页面结构

| 顺序 | 章节 | 锚点 | 标志性效果 |
|---|---|---|---|
| 0 | 开场 | — | 0000 → 8000 小时计数，幕布上掀（每个会话只播一次） |
| 1 | 首屏 | `#top` | 圆形头像是琥珀色的轨道中心（课件「你」那一页），前后双层 canvas 轨道，电子周期性「跃迁」；四个能力标签环绕 |
| 2 | 关于我 | `#about` | 自述随滚动逐字点亮 |
| 3 | 解决问题 | `#problems` | 指针聚光卡片 + 打字机式回答 |
| 4 | 能力模块 | `#capabilities` | 粘性粒子字形「思 · 造 · 传 · 象」随滚动重组 |
| 5 | 硬指标 | `#proof` | 三组工程数据 → 「跃迁」节点 → 发光的 AI 原生大卡片 |
| 6 | 成果作品 | `#portfolio` | 整行反相 + 跟随指针的预览图 |
| 7 | 专业认证 | `#credentials` | 旋转环形印章 |
| 8 | 合作方式 | `#cooperation` | 三张阶梯式「能级」卡片，最高能级反相 |
| 9 | 联系我 | `#contact` | 磁吸圆形 CTA + 轨道 |
| 10 | 页脚 | — | 北京时间时钟、巨幅署名 |

全站背景（`Backdrop`）三层：大气光（每个章节一组颜色，`html[data-section]`）→ Token 粒子场（问题区聚成「？」，联系区聚成「✓」）→ 暗角；底部是分段章节进度条（`ChapterBar`）。

右上角的半圆按钮切换夜 / 昼主题：支持 View Transitions 的浏览器里，新主题会从按钮处以圆形扩散揭示；三块 canvas（粒子场、首屏轨道、能力粒子）各有一套深浅配色。

## 项目结构

```text
src/
├── assets/
│   ├── optimized/            # 页面实际使用的 WebP（首屏头像、案例配图）
│   ├── generated/            # 案例配图原始 PNG（已不直接引用）
│   ├── wxgzh.JPG / xhs.JPG   # 公众号 / 小红书二维码
├── components/
│   ├── ui/                   # Reveal / Magnetic / CountUp / OrbitEmblem 等通用件
│   ├── Backdrop/ ChapterBar/  # 全站背景三层、底部章节进度
│   ├── Preloader/ Cursor/ Header/ Hero/ About/ Problems/
│   ├── Capabilities/ Leap/ Work/ Credentials/ Cooperation/ Contact/ Footer/ QrModal/
├── content/
│   ├── homeContent.js        # 首页全部文案、数字、链接（唯一内容来源）
│   └── homeContent.d.ts
├── lib/
│   ├── orbitField.ts         # 首屏轨道场引擎
│   ├── glyphField.ts         # 粒子字形引擎
│   ├── scroll.ts             # Lenis 顺滑滚动、可嵌套滚动锁
│   ├── theme.ts              # 夜 / 昼主题：读写、记住选择、圆形揭示切换
│   ├── tokenField.ts         # 全站 Token 粒子场引擎
│   └── hooks.ts
├── pages/HomePage.tsx        # 章节编排、导航高亮
├── index.css                 # 设计令牌与全局样式
└── main.tsx
```

## 内容维护

**改文案、数字、链接只改 `src/content/homeContent.js`**，组件里不写死文字。常见入口：

- `heroConfig.titleLines`：首屏标题的断行（拼起来需与 `title` 一致，测试会校验）
- `introConfig.statement` / `highlights`：「关于我」滚动点亮的自述与强调片段
- `capabilityConfig.items[].glyph`：能力模块的粒子汉字（必须是单个字）
- `metricsConfig`：硬指标；`era: 'AI'` 的那组会被渲染为「跃迁」之后的发光大卡片
- `portfolioConfig.categories[].qr`：设为 `gzh` / `xhs` 时点击弹出对应二维码
- `credentialsConfig`、`cooperationConfig`、`audienceConfig`、`contactConfig`、`socialConfig`、`siteLinks`

## 设计原则

- 保留核心内容，不为了视觉效果改动个人定位
- 一个母题贯穿全站：轨道、能级、跃迁；不堆砌无关特效
- 色彩有语义：青色 = AI，琥珀 = 人的判断与结果；其余只用夜蓝、纸白与灰阶
- 动效服务叙事，并完整支持「减少动态效果」：关闭开场、顺滑滚动、粒子动画与主题揭示动画
- 性能：canvas 离屏即暂停、DPR 上限 2；图片全部 WebP；中文字体按 unicode-range 分片按需加载

## 部署

```sh
npm run build
```

构建产物输出到 `dist/`，可部署到 Vercel、Netlify 或任意静态托管。`dist/assets` 中有大量字体分片文件，浏览器只会下载页面实际用到的字形所在分片。
