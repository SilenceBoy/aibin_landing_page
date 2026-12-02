/**
 * 首页内容唯一来源。
 * 改文案、数字、链接只改这里，组件只负责呈现。
 */

export const siteMeta = {
  name: 'Bin哥',
  tagline: '把 AI 变成学习力、生产力和实际结果',
  role: 'AI应用落地与解决方案顾问',
  roleEn: 'AI Solutions Consultant',
  background: '前阿里巴巴本地生活技术经理',
  bookingLink: 'https://wj.qq.com/s2/25653939/5109/',
  email: 'silence52168@gmail.com',
}

export const notionLinks = {
  aiMindset: 'https://ai-map.silencebin.com',
  promptCourse: '',
  xhsCourse: '',
  aiPhotoProject: '',
  aiVisionProject: 'https://ai-vision.silencebin.com',
  newsWeekly: 'https://news.silencebin.com',
  github: 'https://github.com/SilenceBoy',
  toolsAndWorkflow: '',
  contentPortfolio: 'https://ai-map.silencebin.com',
  visualPortfolio: '',
  consulting: '',
  projectCooperation: '',
}

export const navigationItems = [
  { href: '#about', label: '关于我' },
  { href: '#problems', label: '解决问题' },
  { href: '#capabilities', label: '能力模块' },
  { href: '#portfolio', label: '成果作品' },
  { href: '#cooperation', label: '合作方式' },
  { href: '#contact', label: '联系我' },
]

export const heroConfig = {
  title: '把 AI 变成学习力、生产力和实际结果',
  /** 首屏标题的断行方式（拼起来应与 title 一致） */
  titleLines: ['把 AI 变成', '学习力、生产力', '和实际结果'],
  subtitle: 'Bin哥｜AI应用落地与解决方案顾问',
  /** 首屏「从 → 到」流动箭头 */
  journey: { from: '千万级交易系统', to: 'AI 原生工作方式' },
  description:
    '10余年软件研发经验，7年技术管理经验，累计8000+小时AI深度研究与实践，专注 AI 应用落地、AI 多模态生成、AI 协作编程与个人效率提升。',
  primaryButtonText: '查看我的成果',
  primaryButtonLink: '#portfolio',
  secondaryButtonText: '联系合作',
  secondaryButtonLink: '#contact',
  highlights: [
    '8000+ 小时 AI 深度研究与实践',
    '方法论 + 项目 + 内容三线并进',
    '聚焦真实场景，而非停留在工具演示',
  ],
  stats: [
    { label: '软件研发经验', value: '10余年' },
    { label: '技术管理经验', value: '7年' },
    { label: 'AI 深度研究与实践', value: '8000+ 小时' },
  ],
}

export const introConfig = {
  title: '我是谁',
  /** 滚动点亮的大段自述；highlights 中的片段会用强调色 */
  statement:
    '我是 Bin哥。10余年软件研发，7年技术管理，前阿里巴巴本地生活技术经理，做过日均 1400w 订单的核心交易系统。之后的 8000+ 小时，我把自己泡在 AI 里，只为回答一个问题——如何把 AI 变成真正可复用的能力与实际结果。',
  highlights: ['8000+ 小时', '实际结果'],
  paragraphs: [
    '我是 Bin哥，AI应用落地与解决方案顾问，拥有10余年软件研发经验、7年技术管理经验，累计8000+小时AI深度研究与实践。',
    '深耕 AIGC 多模态应用与 AI 工具生态，从需求分析、方案设计到场景实施，为个人与团队提供定制化 AI 应用解决方案。具备 AI Agent、企业知识库与智能工作流的设计与落地经验，帮助企业提升效率，让 AI 能力融入实际业务。',
  ],
  tags: ['AI 应用落地', 'AI 全栈开发', 'AI 内容增长', 'AI 多模态实践'],
}

export const problemConfig = {
  title: '我能帮你把 AI 用到真实场景里',
  description: '把抽象能力翻译成真实问题，帮助你快速判断我能不能帮上忙。',
  items: [
    {
      icon: 'compass',
      tag: '学习路径',
      title: '不会学 AI，不知道从哪开始',
      description: '帮你建立 AI 学习路径、使用边界和高效协作方式。',
    },
    {
      icon: 'boxes',
      tag: '项目落地',
      title: '想做 AI 项目，但落不了地',
      description: '帮你把想法变成产品、工具、流程或可执行方案。',
    },
    {
      icon: 'workflow',
      tag: '提效协作',
      title: '想用 AI 提效，但总觉得不稳定',
      description: '帮你搭建可复用的提示词结构、工作流与协作方式。',
    },
    {
      icon: 'sparkles',
      tag: '内容表达',
      title: '想用 AI 做内容或视觉表达',
      description: '帮你把 AI 用到内容运营、多模态创作和个人品牌增长中。',
    },
  ],
}

export const capabilityConfig = {
  title: '四大能力模块',
  description: '围绕 AI 思维、开发、增长与多模态表达形成可复用能力。',
  items: [
    {
      icon: 'brain',
      glyph: '思',
      title: 'AI 思维与提效赋能',
      description:
        '帮助个人与团队建立 AI 学习与提效体系，设计并落地 AI Agent、企业知识库与智能工作流，让 AI 能力融入实际业务。',
      metrics: [
        { value: '8000+', label: '小时持续研究' },
        { value: 'Notion', label: '知识库' },
        { value: '课程', label: '线下输出' },
      ],
      bulletPoints: [
        '系统研究 AI 如何进入学习、工作与业务场景',
        '建立了完善的 Notion 知识库',
        '涉及 AI 思维、提示词工程与 AI 赋能内容运营课程',
      ],
      metric: '知识库 / 课程 / 方法论',
      buttonText: '查看相关成果',
      buttonLink: '',
    },
    {
      icon: 'code',
      glyph: '造',
      title: 'AI 协作开发与工作流落地',
      description:
        '将工程化思维与 AI 协作开发相结合，从需求分析、产品设计到研发交付，把想法快速变成产品。',
      metrics: [
        { value: '全链路', label: '开发落地' },
        { value: '网站', label: '独立上线' },
      ],
      bulletPoints: [
        '10余年软件研发与7年技术管理背景',
        '独立完成「Bin哥AI光影时空」从开发到上线',
        '实践多个小工具、skills、MCP、AI 工作流与智能体',
      ],
      metric: '从想法到上线闭环',
      buttonText: '查看项目成果',
      buttonLink: notionLinks.aiVisionProject,
    },
    {
      icon: 'megaphone',
      glyph: '传',
      title: 'AI 赋能内容增长与个人品牌运营',
      description: '形成了适用于个人品牌起号、内容生产和经验输出的 AI 辅助 SOP。',
      metrics: [
        { value: '万粉', label: '自媒体博主' },
        { value: '双平台', label: '持续输出' },
      ],
      bulletPoints: [
        '用 AI 学会并实践自媒体运营，总结 AI 辅助起号 SOP',
        '输出 AI 洞察、AI 经验分享与 AI 写真成果',
        '主要活跃在小红书和微信公众号',
      ],
      metric: '增长 / 内容 / 影响力',
      buttonText: '查看内容成果',
      buttonLink: notionLinks.contentPortfolio,
    },
    {
      icon: 'image',
      glyph: '象',
      title: 'AI 多模态创作与商业表达',
      description: '将 AI 生图、生视频等多模态能力用于内容视觉与商业场景。',
      metrics: [
        { value: '写真', label: '方法与审美' },
        { value: '广告', label: '商业表达' },
      ],
      bulletPoints: [
        '在 AI 写真上形成自己的方法和审美',
        '可应用于个人写真、商品广告、电商视觉等场景',
        '擅长通过提示词控制视觉结果',
      ],
      metric: '审美 / 控制 / 商业表达',
      buttonText: '查看案例作品',
      buttonLink: notionLinks.visualPortfolio,
    },
  ],
}

/** 硬指标：从千万级交易系统到 AI 原生 */
export const metricsConfig = {
  title: '从千万级交易系统，到 AI 原生工作方式',
  description: '这些数字对应的是规模、交付、商业化和 AI 原生工作方式。',
  groups: [
    {
      title: '规模与稳定性',
      context: '核心交易系统',
      era: '工程',
      values: [
        { value: '1400w', label: '日订单' },
        { value: '5亿', label: '日 GTV' },
        { value: '25w', label: '活跃商户' },
      ],
    },
    {
      title: '复杂协同与交付',
      context: '政企复杂交付',
      era: '工程',
      values: [
        { value: '17', label: '异构系统集成' },
        { value: '4000w', label: '项目营收' },
      ],
    },
    {
      title: '平台化与商业化',
      context: 'IoT 平台',
      era: '工程',
      values: [
        { value: '270w', label: '创收' },
        { value: '80w', label: '研发成本' },
      ],
    },
    {
      title: 'AI 原生工作方式',
      context: 'Claude / GPT / Gemini',
      era: 'AI',
      values: [
        { value: '8000+', label: '小时深度使用' },
        { value: '1000+', label: '提示词模板' },
        { value: '30+', label: '业务场景智能体' },
      ],
    },
  ],
}

export const portfolioConfig = {
  title: '我做过的一些实践与成果',
  description: '让能力不只停留在表述层，而是对应到产品、方法论、内容资产和商业表达。',
  categories: [
    {
      title: '产品 / 网站',
      buttonText: '查看案例',
      buttonLink: notionLinks.aiVisionProject || notionLinks.newsWeekly || '#contact',
      image: 'product',
      items: [
        {
          title: 'Bin哥AI光影时空',
          shortDescription: '借助 AI 与全栈开发能力独立完成的网站项目，覆盖前端、后端、数据库、运维与运营。',
          proofText: '它证明了：我可以把 AI 用于从想法到上线的完整闭环。',
          tags: ['全栈', 'AI 应用', '产品化'],
          buttonText: '联系查看详情',
          buttonLink: notionLinks.aiVisionProject,
        },
        {
          title: 'AI 新闻周报网站',
          shortDescription: '将内容选题、站点搭建、持续输出串成一个可维护的品牌资产。',
          proofText: '它证明了：我不仅能做工具，也能把长期内容运营做成系统。',
          tags: ['网站', '内容系统', '持续运营'],
          buttonText: '访问网站',
          buttonLink: notionLinks.newsWeekly,
        },
      ],
    },
    {
      title: '知识资产 / 方法论',
      buttonText: '查看案例',
      buttonLink: notionLinks.aiMindset || '#contact',
      image: 'knowledge',
      items: [
        {
          title: '个人 AI 知识站点',
          shortDescription: '持续沉淀 AI 思维、工具实践、案例拆解和工作方法。',
          proofText: '它证明了：我不是零散试用，而是在构建可复用的认知资产。',
          tags: ['知识库', '方法论', '持续沉淀'],
          buttonText: '',
          buttonLink: '',
        },
        {
          title: 'AI 学习与提效 SOP',
          shortDescription: '把 AI 学习、提效与协作拆成可执行步骤，减少试错成本。',
          proofText: '它证明了：我能把经验沉淀为别人也能直接使用的路径。',
          tags: ['SOP', '提效', '协作'],
          buttonText: '',
          buttonLink: '',
        },
      ],
    },
    {
      title: '内容运营与影响力',
      buttonText: '查看案例',
      buttonLink: notionLinks.contentPortfolio || '#contact',
      image: 'content',
      /** 点击后弹出公众号二维码 */
      qr: 'gzh',
      items: [
        {
          title: '公众号内容输出',
          shortDescription: '围绕 AI 洞察、实战经验和多模态表达持续创作，形成内容矩阵。',
          proofText: '它证明了：我能把复杂实践转成公众可理解、可传播的内容。',
          tags: ['内容增长', '个人品牌', '传播'],
          buttonText: '',
          buttonLink: '',
        },
        {
          title: 'AI 经验分享与课程输出',
          shortDescription: '把工作中的方法和认知整理成分享内容与课程主题。',
          proofText: '它证明了：我不只会做，还能讲清楚、教清楚、带着别人做。',
          tags: ['分享', '课程', '赋能'],
          buttonText: '',
          buttonLink: '',
        },
      ],
    },
    {
      title: '多模态案例',
      buttonText: '查看案例',
      buttonLink: notionLinks.visualPortfolio || '#contact',
      image: 'visual',
      /** 点击后弹出小红书二维码 */
      qr: 'xhs',
      items: [
        {
          title: 'AI 多模态案例',
          shortDescription: '聚焦人物写真方向，兼顾风格控制、审美统一和结果交付。',
          proofText: '它证明了：我可以把 AI 视觉结果做成具有商业表达力的内容。',
          tags: ['写真', '审美', '可交付'],
          buttonText: '',
          buttonLink: '',
        },
        {
          title: '商品广告与商业视觉表达',
          shortDescription: '将 AI 生成能力与商业目标结合，用于商品展示和视觉表达。',
          proofText: '它证明了：多模态创作不只是好看，而是可以服务业务目标。',
          tags: ['广告', '商业视觉', '多模态'],
          buttonText: '',
          buttonLink: '',
        },
      ],
    },
  ],
}

export const credentialsConfig = {
  title: '专业认证',
  description: '来自项目管理与 AI 工程方向的第三方能力认证。',
  background: {
    label: '大厂履历',
    title: '前阿里巴巴本地生活技术经理',
    description: '10余年软件研发 · 7年技术管理，经历过千万级订单量的核心交易系统。',
  },
  items: [
    {
      tag: '项目管理',
      name: 'PMP 国际项目管理专业人士认证',
      description: '覆盖项目全生命周期的范围、进度、成本与风险管理方法论。',
    },
    {
      tag: '提示词工程',
      name: '讯飞星火 Prompt Engineer 提示词工程师认证',
      description: '系统化的提示词设计、调优与工程化应用能力认证。',
    },
    {
      tag: '智能体开发',
      name: '阿里达摩院 AI Agent 工程师认证',
      description: '面向 Agent 架构、工具调用与任务编排的工程能力认证。',
    },
    {
      tag: '多模态创作',
      name: '阿里 AIGC 高级设计认证',
      description: 'AIGC 视觉生成与设计表达方向的高级能力认证。',
    },
    {
      tag: 'AI 编程',
      name: '字节跳动豆包 AI Coding 工程师认证',
      description: 'AI 辅助编码与研发提效方向的工程能力认证。',
    },
  ],
}

export const cooperationConfig = {
  title: '你可以这样和我合作',
  description: '三种合作形态，像三个能级——从一次对话，到一起承担结果。',
  items: [
    {
      title: '1 对 1 咨询',
      subtitle: '针对性分析',
      description: '适合希望系统学习 AI、解决 AI 实践卡点、梳理 AI 赋能方向的个人或团队。',
      scenarios: [
        '如何学习 AI',
        'AI 实践中的问题诊断',
        'AI 如何赋能业务',
        'AI 辅助个人学习与提效',
      ],
      suitableFor: '你目前有明确问题，希望在短时间内获得针对性的分析和建议。',
      buttonText: '预约沟通',
      buttonLink: 'https://wj.qq.com/s2/25653939/5109/',
    },
    {
      title: '项目陪跑 / 项目合作',
      subtitle: '结果导向',
      description: '以 AI 应用架构师或解决方案角色参与项目，帮助个人或企业从需求梳理、方案设计到落地推进。',
      scenarios: [
        'AI 提效项目',
        'AI 工作流搭建',
        'AI 内容生产体系设计',
        'AI 项目从 0 到 1 验证',
      ],
      suitableFor: '你已经有方向或项目，但需要一个既懂 AI、又懂落地的人共同推进。',
      buttonText: '联系合作',
      buttonLink: '#contact',
    },
    {
      title: '深度合作 / 全职共建',
      subtitle: '长期共建',
      description: '适合已经明确要推进 AI 转型、AI 项目或 AI 能力建设的企业，可作为核心角色深度参与。',
      scenarios: [
        '企业 AI 能力建设',
        'AI 项目长期共建',
        '业务流程 AI 化',
        '团队 AI 协作与赋能',
      ],
      suitableFor: '你希望找到一个可以真正进入团队、共同承担结果的人。',
      buttonText: '进一步沟通',
      buttonLink: 'mailto:silence52168@gmail.com',
    },
  ],
}

export const audienceConfig = {
  title: '这些场景下，我可能能帮到你',
  items: [
    {
      icon: 'user',
      title: '个人学习者',
      description: '想系统学习 AI，但不知道怎么开始，也不知道如何真正用起来。',
    },
    {
      icon: 'pen',
      title: '创作者 / 个体经营者',
      description: '想用 AI 做内容、提效率、打造个人品牌或做视觉表达。',
    },
    {
      icon: 'rocket',
      title: '创业者 / 小团队',
      description: '想借助 AI 快速验证产品、搭建 workflow、做项目推进。',
    },
    {
      icon: 'building',
      title: '企业团队',
      description: '想做 AI 培训、AI 提效、AI 项目落地或长期共建。',
    },
  ],
}

export const socialConfig = {
  gzh: { label: '公众号', name: 'Bin哥AI跃迁手记', modalTitle: '关注微信公众号', hint: '微信扫码关注' },
  xhs: { label: '小红书', name: 'Bin哥的AI跃迁', modalTitle: '关注我的小红书', hint: '小红书扫码关注' },
}

export const siteLinks = [
  { label: 'AI 光影创作站点', href: notionLinks.aiVisionProject },
  { label: 'AI 知识站点', href: notionLinks.aiMindset },
  { label: 'AI 新闻周报站点', href: notionLinks.newsWeekly },
  { label: 'GitHub', href: notionLinks.github },
]

export const contactConfig = {
  title: '如果你想把 AI 真正用起来，欢迎联系我',
  titleLines: ['如果你想把 AI', '真正用起来，', '欢迎联系我'],
  description:
    '无论你是想学习 AI、提升效率、验证项目，还是寻找长期共建的合作伙伴，都欢迎和我交流。我更关注的不只是会不会用 AI，而是如何把 AI 变成真正可复用的能力与结果。',
  primaryButtonText: '预约 15 分钟沟通',
  primaryButtonLink: 'https://wj.qq.com/s2/25653939/5109/',
  channels: [
    {
      type: 'email',
      label: '邮箱',
      value: 'silence52168@gmail.com',
      href: 'mailto:silence52168@gmail.com',
    },
    {
      type: 'website',
      label: 'AI 新闻周报',
      value: 'news.silencebin.com',
      href: notionLinks.newsWeekly,
    },
  ],
}
