import test from 'node:test'
import assert from 'node:assert/strict'

import {
  heroConfig,
  capabilityConfig,
  portfolioConfig,
  cooperationConfig,
  audienceConfig,
  navigationItems,
} from '../src/content/homeContent.js'

test('首页内容配置包含完整导航锚点', () => {
  const hrefs = navigationItems.map((item) => item.href)

  assert.deepEqual(hrefs, [
    '#about',
    '#problems',
    '#capabilities',
    '#portfolio',
    '#cooperation',
    '#contact',
  ])
})

test('首页核心模块数量符合 v1.5 结构要求', () => {
  assert.equal(capabilityConfig.items.length, 4)
  assert.equal(cooperationConfig.items.length, 3)
  assert.equal(audienceConfig.items.length, 4)
  assert.ok(portfolioConfig.categories.length >= 3)
})

test('Hero 区提供双 CTA 与人物标题', () => {
  assert.match(heroConfig.title, /AI/)
  assert.ok(heroConfig.primaryButtonText)
  assert.ok(heroConfig.secondaryButtonText)
})

import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import {
  contactConfig,
  metricsConfig,
  credentialsConfig,
} from '../src/content/homeContent.js'

const strip = (s) => s.replace(/\s+/g, '')

test('v2 首屏与联系区的断行拼起来与完整标题一致', () => {
  assert.equal(strip(heroConfig.titleLines.join('')), strip(heroConfig.title))
  assert.equal(strip(contactConfig.titleLines.join('')), strip(contactConfig.title))
})

test('v2 每个能力模块都有唯一的单字粒子字形', () => {
  const glyphs = capabilityConfig.items.map((i) => i.glyph)
  glyphs.forEach((g) => assert.equal([...g].length, 1))
  assert.equal(new Set(glyphs).size, glyphs.length)
})

test('v2 硬指标以 AI 原生收尾，认证数量与内容一致', () => {
  assert.equal(metricsConfig.groups.at(-1).era, 'AI')
  assert.equal(credentialsConfig.items.length, 5)
})

test('v2 导航锚点在组件中都有对应的 section id', () => {
  const dir = new URL('../src/components', import.meta.url).pathname
  const sources = readdirSync(dir, { recursive: true })
    .filter((f) => f.endsWith('.tsx'))
    .map((f) => readFileSync(join(dir, f), 'utf8'))
    .join('\n')
  for (const { href } of navigationItems) {
    assert.ok(sources.includes(`id="${href.slice(1)}"`), `缺少 ${href} 对应的 section`)
  }
})
