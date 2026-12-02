export interface NavItem {
  href: string
  label: string
}

export interface HeroStat {
  label: string
  value: string
}

export interface HeroConfig {
  title: string
  titleLines: string[]
  subtitle: string
  journey: { from: string; to: string }
  description: string
  primaryButtonText: string
  primaryButtonLink: string
  secondaryButtonText: string
  secondaryButtonLink: string
  highlights: string[]
  stats: HeroStat[]
}

export interface IntroConfig {
  title: string
  statement: string
  highlights: string[]
  paragraphs: string[]
  tags: string[]
}

export interface InfoCard {
  icon: string
  title: string
  description: string
  tag?: string
}

export interface MetricValue {
  value: string
  label: string
}

export interface CapabilityItem {
  icon: string
  glyph: string
  title: string
  description: string
  metrics: MetricValue[]
  bulletPoints: string[]
  metric: string
  buttonText: string
  buttonLink: string
}

export interface MetricGroup {
  title: string
  context: string
  era: string
  values: MetricValue[]
}

export interface PortfolioCard {
  title: string
  shortDescription: string
  proofText: string
  tags: string[]
  buttonText: string
  buttonLink: string
}

export type QrKind = 'gzh' | 'xhs'

export interface PortfolioCategory {
  title: string
  buttonText: string
  buttonLink: string
  image: 'product' | 'knowledge' | 'content' | 'visual'
  qr?: QrKind
  items: PortfolioCard[]
}

export interface CredentialItem {
  tag: string
  name: string
  description: string
}

export interface CooperationItem {
  title: string
  subtitle: string
  description: string
  scenarios: string[]
  suitableFor: string
  buttonText: string
  buttonLink: string
}

export interface ContactChannel {
  type: string
  label: string
  value: string
  href: string
}

export interface ContactConfig {
  title: string
  titleLines: string[]
  description: string
  primaryButtonText: string
  primaryButtonLink: string
  channels: ContactChannel[]
}

export interface SocialAccount {
  label: string
  name: string
  modalTitle: string
  hint: string
}

export const siteMeta: {
  name: string
  tagline: string
  role: string
  roleEn: string
  background: string
  bookingLink: string
  email: string
}

export const notionLinks: Record<string, string>
export const navigationItems: NavItem[]
export const heroConfig: HeroConfig
export const introConfig: IntroConfig
export const problemConfig: {
  title: string
  description: string
  items: InfoCard[]
}
export const capabilityConfig: {
  title: string
  description: string
  items: CapabilityItem[]
}
export const metricsConfig: {
  title: string
  description: string
  groups: MetricGroup[]
}
export const portfolioConfig: {
  title: string
  description: string
  categories: PortfolioCategory[]
}
export const credentialsConfig: {
  title: string
  description: string
  background: { label: string; title: string; description: string }
  items: CredentialItem[]
}
export const cooperationConfig: {
  title: string
  description: string
  items: CooperationItem[]
}
export const audienceConfig: {
  title: string
  items: InfoCard[]
}
export const socialConfig: Record<QrKind, SocialAccount>
export const siteLinks: { label: string; href: string }[]
export const contactConfig: ContactConfig
