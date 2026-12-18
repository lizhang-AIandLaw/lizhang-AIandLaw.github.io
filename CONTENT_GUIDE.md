# 主页内容与排版规范

本文件是 Li Zhang 个人主页的维护指南。修改内容或设计前先读这里；以后调整规则，直接编辑本文件。用户当前明确指令优先于本指南。

最后更新：2026-12-17。

## 当前状态

- 主页正式地址为 `https://lizhang.dev/`，CV 为 `https://lizhang.dev/files/LiZhangCV2026.pdf`。GitHub Pages 在仓库设置中绑定域名，使用 Actions 部署。Cloudflare 仅提供 DNS 解析，保留 GitHub 归属验证 TXT。更换域名时同步修改 `src/hooks/usePageViews.ts` 和统计 Worker 的 `SITE_ORIGIN`，分别部署并验证。
- 2026-12-17，用户确认发布 E 版匹兹堡像素风主页。线上版本以 GitHub Actions 的 Deploy to GitHub Pages 结果为准。
- 使用 `academic` 模板，正文英文。保持自然的第一人称和有辨识度的像素细节，用颜色和图标提示链接。避免堆数字、装饰性标签和访客答题环节。

## 内容放在哪里

| 内容 | 唯一主要维护位置 | 使用方式 |
| --- | --- | --- |
| 姓名、联系方式、CV、导航开关、首页栏目顺序 | `content/site.json` | 调整 `sections`、`features`、`contact`、`social` 等字段 |
| About 正文与研究方向 | `content/about.md` | 正文为首屏简介，YAML 的 `researchAreas` 管理两组研究方向、插图和链接 |
| 论文、作者、研究问题、摘要与资源链接 | `content/publications/*.md` | 每篇一个文件；首页和 Publications 页复用同一数据 |
| 首页代表论文 | `content/site.json` → `selectedPublicationIds` | 仅维护论文 ID 和顺序，不另复制一套论文条目 |
| News | `content/news.json` | 新消息置于列表中，展示按 `sortDate` 倒序排列 |
| 学历与详细工作经历 | `content/experience.json` | Education 与 Positions 页 |
| 奖项 | `content/awards.json` | 记录奖项、授予机构与日期 |
| 审稿与学术服务 | `content/service.json` | 维护会议／工作坊和期刊列表 |
| 页面结构与显示逻辑 | `src/templates/academic/*.tsx` | 内容优先改 Markdown／JSON，不把文案写死在组件里 |
| 正式样式 | `src/templates/academic/academic.css` | 全站通用、响应式和深色模式样式 |

`content/zh/` 目前保留了一套对应内容，很多仍是英文镜像。修改已有镜像字段时同步维护，避免语言回退出现旧版本；用户要求真正翻译时再翻译，不自行改变学位、职位或论文名称。

`content/about.md` 的 `journeyPhases` 是旧时间线数据。当前首页不展示 My Journey；新经历只需维护 `experience.json`，不要为恢复旧时间线重复添加内容。

## 首页的分工

顶栏导航顺序为 **Home → Experience → Publications**，在 `src/site.config.ts` 的 `navItems` 中维护。

首页顺序为 **About → Research → News → Selected Publications → Awards & Honors → Service**。

- `hero` 显示问候、头像、研究定位、简介、可展开的 How I got here、邮箱与学术链接。Google Scholar、GitHub、LinkedIn 和 CV 均带图标与文字，CV 只设一个入口。办公地址放在页脚。
- 顶栏放像素猫狗、姓名、导航与外观切换。金毛开场，奶牛猫收尾，五只狗和五只猫每 6 秒交替轮换，点击可暂停和恢复。系统设置减少动态效果时改为手动切换。顺序见 `Layout.tsx` 的 `pets`。
- 首页标签为 “Li Zhang’s Desk · AI & Law”，`index.html` 和 `Layout.tsx` 同步维护。子页保留姓名和栏目名。标签页固定使用 16 × 16 像素金毛，`public/favicon-golden.svg` 和 `public/favicon.ico`（16、32、48 像素）需同步维护。
- `bio` 在匹兹堡天际线下、News 前显示 Research。评测和训练方向使用简单的像素放大镜和芯片。两个单行问题使用平行句式，第一句比较智能体和专业人士的表现，第二句追问如何缩小差距。桌面和手机使用相同的简短问句。每个方向再用一句话概述长期研究目标，具体工作交给论文条目说明。两栏的标题、问题、说明和链接逐行对齐，默认保持相同行数。`visibleLinks` 决定默认显示数量，其他链接通过 More 展开。
- 详细工作职责、完整教育时间线、成绩等放 Experience；不再把整套经历复制到首页。
- News 记录发生了什么新事件；代表论文记录成果本身。二者可以指向同一论文，但文字应承担不同功能。
- 奖项栏目汇总荣誉；论文上的获奖标记帮助识别对应成果，可以保留。
- Service 只在首页末尾、页脚前显示。旧链接 `/experience#service` 跳转到 `/#service`。
- Service 保留会议与工作坊、期刊两组完整名称。分组标题只用文字，桌面两栏逐行对齐，手机分组纵排。使用小色块和留白区分条目，不加横线。工作坊用 `名称 @ 主会` 标明所属会议。
- 联系方式集中在侧栏；不再增加重复的 Contact 区块。

## About 写作

1. 定位段保留用户确认的含义，强调为法律及其他专业工作开发 AI 智能体。
2. 身份段写当前项目、学校、导师和近期研究经历。
3. 在 How I got here 中简写学历和经历，保留正式机构链接。

- 直接写研究对象、方法与任务，避免空泛的个人成长叙述。
- 不恢复已删除的银行 Legal Counselor 工作经历句；该经历留在 Experience 页。
- Thomson Reuters 简介使用用户确认的 `In Summer 2026, I interned at Thomson Reuters Labs on legal agents.`；不要自行恢复 About 中的 long-term memory 长版本。
- 段落之间一个空行。只加粗研究核心概念和方向标题，不整段加粗。
- 链接写成 `[有意义的名称](完整 URL)`，不要直接展示很长的网址。
- 添加或修改链接后，逐项打开并核对目标的机构、人物或论文标题；不能只凭 HTTP 状态码判断正确。最近一次 About 核对见 [链接核对记录](docs/about-link-audit.md)。
- 每一条研究方向之间留出清晰间距；不要把完整论文作者、发表信息复制进 About。
- 用户提供的原文优先保留。超出明确指定的删改范围时，先列出具体建议或制作本地预览。

## 论文条目

### 必要字段

使用稳定 `id`、准确 `title`、完整有序 `authors`、`venue`、`venueType`、数值 `year`、`status` 和 `links`。摘要写在 frontmatter 之后。

- `venueType`：`conference`、`workshop`、`demo`、`preprint`。
- `status`：`accepted`、`published`、`preprint`。仅依据用户提供或已核实的来源更新。
- `venue` 保留真实类别，例如 Main／Findings／Workshop，不能因精简而丢失。
- 已确认 PLawBench 为 `ACL 2026 Main`，论文条目与 News 使用一致的类别。
- 会议与年份每篇只显示一次，首页在研究问题前，完整列表在作者下方。会议名与年份之间只用空格，不加逗号，例如 `CS&Law 2026`、`JURIX 2025`。模板仅在 `venue` 未含年份时补上年份。
- 始终保存完整作者列表和顺序。网页可以折叠长作者列表，不可从源数据删除作者。
- 本人姓名由 `site.json` 的 `name.authorVariants` 自动识别并突出显示。
- `isFirstAuthor`、`isCoFirst` 等是论文事实元数据；即使不显示标签也应保留。
- 不添加 `First Author` 文字徽章：作者顺序已经显示这一事实。
- `specialBadges` 用于真实奖项等额外信息；共同一作说明由 `isCoFirst` 渲染。
- 首页和 Publications 页共用展开样式。摘要按普通正文排版，与论文标题左对齐，保留页面底色，不加引用竖线和缩进。资源和展开控件使用文字链接样式。关键词在摘要下方用小号字显示。
- 首页当前精选 6 篇。新增时在 `summary` 中用一句话提出论文想回答的研究问题，说明研究动机，避免只报结果。精选列表不放缩略图。
- 精选默认显示可点击的标题、会议、共同一作或获奖信息及研究问题。右侧加号展开作者、资源和摘要。完整 Publications 页按年份降序列出所有论文，保留作者列表，不显示搜索、筛选、类别标签或数量。
- 不改已有 ID 来追随会议变更；ID 可能被首页配置或链接引用。

结构示例（占位值，发布前替换并核实）：

```yaml
---
id: stable-paper-id
title: "Exact Paper Title"
authors: [Li Zhang, Coauthor Name]
venue: "Conference Name"
venueType: conference
year: 2026
status: accepted
isFirstAuthor: true
keywords: [Topic One, Topic Two]
links:
  paper: "https://example.org/paper"
  code: "https://github.com/owner/repository"
---

A concise, source-backed abstract of the paper.
```

## News 与经历

### News

- 标题写事件及结果，例如 `DLawBench accepted to EMNLP 2026 Main`。
- 展开说明只补充标题没有提供的信息，例如研究任务、论文全名或活动地点；不要再次写一遍“该论文已被该会议接收”。
- 通常一条短句即可。Paper／Code／Event 等操作放 `links`。
- `date` 统一使用可读的月年，例如 `Oct 2026`，无需显示具体日。新条目的 `sortDate` 按已确认的月份使用 `YYYY-MM`，不为排序补造具体日；既有条目中已知的完整日期可保留。
- 首页默认展示最近 3 条，旧消息通过 Earlier updates 展开。
- 新增时检查同一事件是否已有条目；获奖和接收是不同事件，可分别记录。

### Experience

- 页面顺序为 **Education → Research & Professional Experience**。
- 学历放 `education.courses`；工作或研究职位放 `timeline`。
- Education 和下方经历共用时间线样式。每所学校用 `illustration` 指定像素图标，`institutionUrl` 指向学校官网。日期统一为 `Aug 2024 — Apr 2028` 这样的月年区间。
- `start`／`end` 使用 ISO 日期；未结束的职位省略 `end`，按事实设置 `isCurrent`。
- 机构、职位和日期仅在标题区出现一次；`summary` 概括职责，`highlights` 提供新增细节。
- Research & Professional Experience 按开始时间倒序排列。每段经历用 `illustration` 指定小像素图标，`companyUrl` 指向机构官网。默认展示概述，点击 Details 展开职责。
- 不添加 “building a strong foundation”“broadening exposure” 等没有具体信息的句子。
- 已结束的经历用过去时；不要把经历中的具体事实随意迁移到简介。
- 不在经历、项目或文章卡片底部重复显示用圆点连接的关键词串。
- 学位名称需要依据用户或原始证书确认，不能仅凭专业方向自行改写正式学位。

## 排版与交互

- 使用 `academic.css` 控制学术模板。桌面单栏最大宽度 880px。标题、界面和 Research 问句用 Atkinson Hyperlegible Next，开场定位和论文概括用 Literata。Research 问句为 19px，窄屏随可用宽度缩小至最小 16px。字体随网站构建。
- 论文标题 20px，概括 16.5px。手机端两组研究方向纵向排列，保留图标和文字，避免横向溢出。
- 展开与收起提示（如 Show recent updates、More、Details）统一用 Atkinson Hyperlegible Next，字号 16px，字重 550。同一行的操作链接使用相同排版。
- `content/images/pixel/` 存放像素猫狗、研究图标和匹兹堡像素画。保留最初 E 版 480 × 80 的构图与留白，夜景仅改变原图配色与灯光。昼夜版所有形状、位置和尺寸保持一致，避免增添抢眼的装饰。
- `content/images/links/` 存放 [Google Scholar 网站图标](https://scholar.google.com/favicon.ico)中的 48px 原图、[GitHub 官方 Invertocat](https://brand.github.com/foundations/logo) 与 [LinkedIn 官方 in 标志](https://brand.linkedin.com/downloads)。使用原比例，深色模式为 GitHub 和 LinkedIn 切换白色版。邮箱和 CV 用 Lucide 的信封和文档图标。
- 模式切换放顶栏，保留明亮、深色、跟随系统三种模式及原有持久化行为。
- 保留键盘焦点样式、按钮可访问名称、摘要展开状态和作者展开功能。
- 论文标题、摘要、作者、链接之间应形成清晰层级。不要用更多标签来填充留白。

## 修改、预览与发布

1. 检查当前 Git 改动和本文件，定位对应内容源。
2. 对文本更新优先改内容文件；对表现更新改模板，避免无关重写和全文件格式化。
3. 检查对应 `content/zh/` 镜像，保留 ID、作者顺序和来源链接。
4. 使用 `npm run build` 与 `git diff --check`；组件变动运行相应 ESLint 检查。
5. 视觉变更在浏览器检查桌面与手机，至少检查首屏、论文卡片、展开摘要、模式切换和无水平溢出。
6. 用户要求“先列出来”时先列清具体删改；要求“预览”时保持本地，不默认推送上线。
7. 得到发布指令后提交并推送。`main` 推送触发 `.github/workflows/deploy.yml`，必须确认 Actions 成功并检查线上版本后再报告上线。
8. 用户改变设计或内容规则时直接更新本文件，避免另建一份互相冲突的指引。

本地启动：

```sh
npm run dev -- --host 127.0.0.1 --port 5173
```

- 普通本地页面：`http://127.0.0.1:5173/`
- 手机预览：`http://127.0.0.1:5173/design/typography-preview/mobile.html`

手机检查入口位于 `design/typography-preview/mobile.html`，仅用于本地开发。预览截图也放在该目录，作为本地审阅材料，不纳入 Git 或生产构建；其中旧截图可能保留历史方案，以当前页面和本规范为准。

## 待确认事项

- About 使用用户确认的 `Master of Law`，Experience 的历史数据仍为 `Master of Computational Law`。正式名称需确认后再统一，当前不擅自改动学历记录。

## 访问统计

- 公开主页不显示访问统计。仅在 GitHub Actions 设置公开变量 `VISITS_ORIGIN` 时启用。构建后变量对所有人可见，只能写 Worker 的公开源地址。
- `src/hooks/usePageViews.ts` 只上报可见页面的固定代号和自动化标识，不发查询参数、姓名、指纹或完整来源地址。尊重 DNT 和 GPC。没有访客级 ID，统计的是浏览次数。
- 在正式域名的 `/visits.html` 点击“排除此浏览器”可在当前浏览器停止上报，点击“恢复默认统计”可撤销。设置页本身不计数，未设访客 ID。换浏览器、设备、域名或清除网站数据后需重新设置。
- `analytics/` 是单独部署的 Cloudflare Worker 和 D1 数据表。主页发布流程不会部署后台。私有入口、登录密钥和数据库配置不进入仓库或网站产物。
- 后台展示纽约时间、国家或地区估计、页面与访问类型。Agent 分类为估计，不能覆盖未运行页面脚本的机器人。详见 [统计维护说明](analytics/README.md)。
