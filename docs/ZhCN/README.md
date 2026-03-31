# gstack

你好，我是 [Garry Tan](https://x.com/garrytan)。我是 [Y Combinator](https://www.ycombinator.com/) 的总裁兼 CEO。在这里，我与数千家创业公司合作过，包括 Coinbase、Instacart 和 Rippling——当它们的创始人还只是车库里的两三个人时。这些公司现在价值数百亿美元。在加入 YC 之前，我设计了 Palantir 的 Logo，也是那里最早的工程经理/产品经理/设计师之一。我联合创办了 Posterous，一个后来卖给 Twitter 的博客平台。2013 年，我构建了 YC 的内部社交网络 Bookface。作为一名设计师、产品经理和工程经理，我一直在构建产品。

而现在，我正处于某种全新纪元的中心。

在过去 60 天里，我写了 **超过 600,000 行生产代码**——其中 35% 是测试——作为兼职工作的一部分，我每天能产出 **10,000 到 20,000 行可用代码**，同时还要履行 YC CEO 的所有职责。这不是打字错误。我最近一次 `/retro`（过去 7 天的开发者统计）显示，跨 3 个项目：**新增 140,751 行代码，362 次提交，约 115k 净 LOC**。模型每周都在大幅进步。我们正处于某种真实事物的黎明——一个人可以以过去需要二十人团队的规模发布代码。

**2026 年——1,237 次贡献且还在增加：**

![GitHub contributions 2026 — 1,237 contributions, massive acceleration in Jan-Mar](../images/github-2026.png)

**2013 年——当我在 YC 构建 Bookface 时（772 次贡献）：**

![GitHub contributions 2013 — 772 contributions building Bookface at YC](../images/github-2013.png)

同一个人。不同的时代。差异在于工具。

**gstack 就是我做到这一点的方式。** 它是我的开源软件工厂。它将 Claude Code 变成一支你真正管理的虚拟工程团队——一个重新思考产品的 CEO、一个锁定架构的工程经理、一个发现 AI 模式问题的设计师、一个发现生产级 bug 的偏执审查者、一个打开真实浏览器并点击你的应用的 QA 负责人，以及一个发布 PR 的发布工程师。十五个专家和六个强力工具，全部作为斜杠命令，全部是 Markdown，**全部免费，MIT 许可证，现在就可用。**

我正在学习如何达到 2026 年 3 月代理系统的边界，这是我的实时实验。我分享它是因为我希望全世界都能加入这段旅程。

Fork 它。改进它。让它成为你的。不要憎恨，去欣赏。

**适合谁：**
- **创始人和 CEO**——尤其是那些仍然想发布代码的技术型创始人。这就是你如何像二十人团队一样构建。
- **Claude Code 新用户**——gstack 是最好的入门方式。结构化的角色而不是空白提示。
- **技术主管和资深工程师**——为每个 PR 带来严格的审查、QA 和发布自动化

## 快速入门：你的前 10 分钟

1. 安装 gstack（30 秒——见下文）
2. 运行 `/office-hours`——描述你在构建什么。它会让你在写一行代码之前重新思考问题。
3. 在任何功能想法上运行 `/plan-ceo-review`
4. 在任何有变更的分支上运行 `/review`
5. 在你的预发布 URL 上运行 `/qa`
6. 到此为止。你会知道这是否适合你。

预期在已经设置好测试的任何仓库上，首次有用运行在 5 分钟内完成。

## 安装——只需 30 秒

**要求：** [Claude Code](https://docs.anthropic.com/en/docs/claude-code)、[Git](https://git-scm.com/)、[Bun](https://bun.sh/) v1.0+

### 步骤 1：安装到你的机器

打开 Claude Code 并粘贴这个。Claude 会完成其余工作。

> 安装 gstack（中文版本）：运行 **`git clone https://github.com/xielingwang/cngstack.git ~/.claude/skills/gstack && cd ~/.claude/skills/gstack && ./setup`**，然后在 CLAUDE.md 中添加一个 "gstack" 部分，说明使用 gstack 的 /browse skill 进行所有网页浏览，永远不要使用 mcp\_\_claude-in-chrome\_\_\* 工具，并列出可用的 skills：/office-hours, /plan-ceo-review, /plan-eng-review, /plan-design-review, /design-consultation, /review, /ship, /browse, /qa, /qa-only, /design-review, /setup-browser-cookies, /retro, /investigate, /document-release, /codex, /careful, /freeze, /guard, /unfreeze, /gstack-upgrade。然后询问用户是否也想将 gstack 添加到当前项目中，以便团队成员也能使用。

### 步骤 2：添加到你的仓库以便团队成员使用（可选）

> 将 gstack 添加到此项目：运行 **`cp -Rf ~/.claude/skills/gstack .claude/skills/gstack && rm -rf .claude/skills/gstack/.git && cd .claude/skills/gstack && ./setup`**，然后在此项目的 CLAUDE.md 中添加一个 "gstack" 部分，说明使用 gstack 的 /browse skill 进行所有网页浏览，永远不要使用 mcp\_\_claude-in-chrome\_\_\* 工具，列出可用的 skills：/office-hours, /plan-ceo-review, /plan-eng-review, /plan-design-review, /design-consultation, /review, /ship, /browse, /qa, /qa-only, /design-review, /setup-browser-cookies, /retro, /investigate, /document-release, /codex, /careful, /freeze, /guard, /unfreeze, /gstack-upgrade，并告诉 Claude 如果 gstack skills 不工作，运行 `cd .claude/skills/gstack && ./setup` 来构建二进制文件并注册 skills。

真实文件会被提交到你的仓库（不是子模块），所以 `git clone` 就能工作。所有内容都在 `.claude/` 内。没有任何东西触及你的 PATH 或在后台运行。

## 看它工作

```
你：    我想为我的日历构建一个每日简报应用。
你：    /office-hours
Claude: [询问痛点——具体例子，不是假设性的]

你：    多个 Google 日历，有过时信息的事件，错误的地点。
        准备工作永远做不完，结果也不够好...

Claude: 我要对这个框架提出质疑。你说"每日简报应用"。
        但你实际描述的是一个私人参谋长 AI。
        [提取出 5 个你没意识到你在描述的能力]
        [挑战 4 个前提——你同意、不同意或调整]
        [生成 3 个实现方法及工作量估算]
        推荐：明天发布最窄的楔子，从真实使用中学习。
        完整愿景是一个 3 个月的项目——从一个真正有效的
        每日简报开始。
        [写设计文档 → 自动输入下游 skills]

你：    /plan-ceo-review
        [阅读设计文档，质疑范围，运行 10 节审查]

你：    /plan-eng-review
        [数据流、状态机、错误路径的 ASCII 图]
        [测试矩阵、失败模式、安全问题]

你：    批准计划。退出计划模式。
        [跨 11 个文件写 2,400 行。约 8 分钟。]

你：    /review
        [自动修复] 2 个问题。[询问] 竞态条件 → 你批准修复。

你：    /qa https://staging.myapp.com
        [打开真实浏览器，点击流程，发现并修复 bug]

你：    /ship
        测试：42 → 51（+9 新增）。PR：github.com/you/app/pull/42
```

你说"每日简报应用"。Agent 说"你在构建一个参谋长 AI"——因为它倾听你的痛点，而不是你的功能请求。然后它挑战你的前提，生成三个方法，推荐最窄的楔子，并写了一个输入到每个下游 skill 的设计文档。八个命令。这不是 copilot。这是一个团队。

## 冲刺

gstack 是一个流程，不是工具的集合。Skills 按照冲刺运行的方式排序：

**思考 → 计划 → 构建 → 审查 → 测试 → 发布 → 反思**

每个 skill 输入到下一个。`/office-hours` 写一个 `/plan-ceo-review` 会读取的设计文档。`/plan-eng-review` 写一个 `/qa` 会采用的测试计划。`/review` 发现 `/ship` 验证已修复的 bug。没有东西会遗漏，因为每一步都知道之前发生了什么。

一次冲刺，一个人，一个功能——用 gstack 大约需要 30 分钟。但改变一切的是：你可以并行运行 10-15 次这样的冲刺。不同的功能，不同的分支，不同的 agents——都在同一时间。这就是我如何在一天内发布 10,000+ 行生产代码同时做我的本职工作。

| Skill | 你的专家 | 他们做什么 |
|-------|----------|------------|
| `/office-hours` | **YC Office Hours** | 从这里开始。六个强迫性问题在你写代码之前重新思考你的产品。对框架提出质疑，挑战前提，生成实现替代方案。设计文档输入到每个下游 skill。 |
| `/plan-ceo-review` | **CEO / 创始人** | 重新思考问题。找到隐藏在请求中的 10 星产品。四种模式：扩展、选择性扩展、保持范围、缩减。 |
| `/plan-eng-review` | **工程经理** | 锁定架构、数据流、图表、边界情况和测试。将隐藏的假设暴露出来。 |
| `/plan-design-review` | **资深设计师** | 对每个设计维度评分 0-10，解释什么是 10，然后编辑计划达到目标。AI 模式检测。交互式——每个设计选择一个 AskUserQuestion。 |
| `/design-consultation` | **设计合伙人** | 从零构建完整的设计系统。了解领域，提出创意风险，生成真实的产品模型。设计处于所有其他阶段的核心。 |
| `/review` | **资深工程师** | 发现通过 CI 但会在生产环境中爆炸的 bug。自动修复明显的。标记完整性缺口。 |
| `/investigate` | **调试者** | 系统性的根本原因调试。铁律：没有调查就没有修复。追踪数据流，测试假设，3 次失败修复后停止。 |
| `/design-review` | **会写代码的设计师** | 与 /plan-design-review 相同的审计，然后修复发现的问题。原子提交，前后截图。 |
| `/qa` | **QA 负责人** | 测试你的应用，发现 bug，用原子提交修复它们，重新验证。为每个修复自动生成回归测试。 |
| `/qa-only` | **QA 报告员** | 与 /qa 相同的方法论但只报告。当你想要纯 bug 报告而不修改代码时使用。 |
| `/ship` | **发布工程师** | 同步 main，运行测试，审计覆盖率，推送，打开 PR。如果你没有测试框架，会自动引导。一个命令。 |
| `/document-release` | **技术文档工程师** | 更新所有项目文档以匹配你刚发布的内容。自动捕获过时的 README。 |
| `/retro` | **工程经理** | 团队感知的每周回顾。每人细分、发布连胜、测试健康趋势、成长机会。 |
| `/browse` | **QA 工程师** | 给 agent 眼睛。真实的 Chromium 浏览器，真实的点击，真实的截图。每条命令约 100ms。 |
| `/setup-browser-cookies` | **会话管理员** | 从你的真实浏览器（Chrome、Arc、Brave、Edge）导入 cookies 到无头会话。测试需要认证的页面。 |

### 强力工具

| Skill | 它做什么 |
|-------|----------|
| `/codex` | **第二意见**——来自 OpenAI Codex CLI 的独立代码审查。三种模式：review（通过/失败门控）、对抗性挑战和开放咨询。当 `/review` 和 `/codex` 都运行时有跨模型分析。 |
| `/careful` | **安全护栏**——在破坏性命令之前警告（rm -rf、DROP TABLE、force-push）。说"小心"激活。可以覆盖任何警告。 |
| `/freeze` | **编辑锁定**——将文件编辑限制在一个目录。防止调试时意外更改范围外的内容。 |
| `/guard` | **完全安全**——`/careful` + `/freeze` 合并为一个命令。生产工作的最大安全性。 |
| `/unfreeze` | **解锁**——移除 `/freeze` 边界。 |
| `/gstack-upgrade` | **自更新器**——将 gstack 升级到最新版本。检测全局 vs vendored 安装，同步两者，显示变更内容。 |

## 10-15 个并行冲刺

gstack 与一次冲刺配合很强大。与十个同时运行的冲刺一起则是变革性的。

[Conductor](https://conductor.build) 并行运行多个 Claude Code 会话——每个都在自己隔离的工作区中。一个会话在新想法上运行 `/office-hours`，另一个在 PR 上做 `/review`，第三个实现一个功能，第四个在预发布环境运行 `/qa`，还有六个在其他分支上。都在同一时间。我经常运行 10-15 个并行冲刺——这是目前的实际上限。

冲刺结构是使并行性工作的原因。没有流程，十个 agents 是十个混乱源。有了流程——思考、计划、构建、审查、测试、发布——每个 agent 确切知道做什么和何时停止。你像 CEO 管理团队一样管理它们：检查重要的决策，让其余的自行运行。

---

## 来乘风破浪

这是**免费、MIT 许可、开源、现在就可用。** 没有高级版。没有等待列表。没有附加条件。

我开源了我的开发方式，我正在这里积极升级我自己的软件工厂。你可以 fork 它并让它成为你的。这就是全部意义。我希望每个人都加入这段旅程。

同样的工具，不同的结果——因为 gstack 给你结构化的角色和审查关卡，而不是通用的 agent 混乱。那种治理是快速发布与鲁莽发布之间的区别。

模型正在快速进步。现在就搞清楚如何与它们工作的人——真正与它们工作，不只是浅尝辄止——将拥有巨大的优势。这就是那个窗口。走吧。

十五个专家和六个强力工具。全部斜杠命令。全部 Markdown。全部免费。**[github.com/garrytan/gstack](https://github.com/garrytan/gstack)**——MIT 许可证

## 文档

| 文档 | 覆盖内容 |
|------|----------|
| [Skill 深入解析](skills.md) | 每个 skill 的哲学、示例和工作流 |
| [架构](../../ARCHITECTURE.md) | 设计决策和系统内部 |
| [浏览器参考](../../BROWSER.md) | `/browse` 的完整命令参考 |
| [贡献](../../CONTRIBUTING.md) | 开发设置、测试、贡献者模式和开发模式 |
| [变更日志](../../CHANGELOG.md) | 每个版本的新内容 |

## 故障排除

**Skill 没有显示？** `cd ~/.claude/skills/gstack && ./setup`

**`/browse` 失败？** `cd ~/.claude/skills/gstack && bun install && bun run build`

**安装过时？** 运行 `/gstack-upgrade`——或在 `~/.gstack/config.yaml` 中设置 `auto_upgrade: true`

**Claude 说它看不到 skills？** 确保你项目的 `CLAUDE.md` 有一个 gstack 部分。添加这个：

```
## gstack
Use /browse from gstack for all web browsing. Never use mcp__claude-in-chrome__* tools.
Available skills: /office-hours, /plan-ceo-review, /plan-eng-review, /plan-design-review,
/design-consultation, /review, /ship, /browse, /qa, /qa-only, /design-review,
/setup-browser-cookies, /retro, /investigate, /document-release, /codex, /careful,
/freeze, /guard, /unfreeze, /gstack-upgrade.
```

## 许可证

MIT。永远免费。去构建点什么吧。