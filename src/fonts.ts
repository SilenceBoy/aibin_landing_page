// 思源宋体的 @font-face 规则（按 unicode-range 拆成几百条）体积较大，
// 单独成包异步加载，不阻塞首屏渲染；字体本身是 swap 策略，到达后自动替换。
// 400（长段自述）/ 700（标题、数字）/ 900（首屏、大标题）
import '@fontsource/noto-serif-sc/400.css'
import '@fontsource/noto-serif-sc/700.css'
import '@fontsource/noto-serif-sc/900.css'
