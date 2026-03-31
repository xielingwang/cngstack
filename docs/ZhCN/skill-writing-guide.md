# gstack Skill 深度解析：原理、结构与 Agent 理解机制

本文档面向想要学习 skill 写法的开发者，全面解析 gstack skill 系统的工作原理。

---

## 目录

1. [核心概念](#核心概念)
2. [Skill 文件结构](#skill-文件结构)
3. [Frontmatter 元数据](#frontmatter-元数据)
4. [模板变量系统](#模板变量系统)
5. [Agent 如何发现和加载 Skill](#agent-如何发现和加载-skill)
6. [Agent 如何理解和执行 Skill](#agent-如何理解和执行-skill)
7. [Hook 系统：注入安全检查](#hook-系统注入安全检查)
8. [Skill 复杂度梯度](#skill-复杂度梯度)
9. [最佳实践与设计模式](#最佳实践与设计模式)
10. [调试与开发工作流](#调试与开发工作流)

---

## 核心概念

### 什么是 Skill？

Skill 是一段**给 AI Agent 阅读的结构化指令**。它不是代码库，不是函数调用，而是一个精心设计的 Markdown 文档，告诉 Agent：

1. **何时触发**（description 字段中的关键词）
2. **能做什么**（allowed-tools 声明的工具权限）
3. **如何执行**（文档正文的工作流步骤）
4. **如何安全退出**（状态报告协议）

### Skill 与 Prompt 的区别

| 特性 | 传统 Prompt | Skill |
|------|-------------|-------|
| 生命周期 | 单次对话 | 持久化，可跨会话复用 |
| 触发方式 | 手动粘贴 | 关键词自动匹配 |
| 工具权限 | 继承会话权限 | 独立声明 `allowed-tools` |
| 安全边界 | 无 | Hook 系统可注入检查 |
| 可发现性 | 用户需记住内容 | Agent 主动建议 |

### 双文件架构

每个 skill 由两个文件组成：

```
skill-name/
├── SKILL.md.tmpl    # 模板文件（开发者编辑）
└── SKILL.md         # 生成文件（Agent 读取）
```

**为什么分开？**
- `.tmpl` 包含 `{{PLACEHOLDER}}` 变量，支持跨 skill 共享逻辑
- `.md` 是展开后的最终指令，Agent 直接读取
- 构建时自动生成，确保一致性

---

## Skill 文件结构

### 目录结构

```
gstack/
├── SKILL.md.tmpl           # 主入口 skill
├── ship/
│   ├── SKILL.md.tmpl       # ship skill 模板
│   └── SKILL.md            # 生成的 ship skill
├── careful/
│   ├── SKILL.md.tmpl
│   ├── bin/
│   │   └── check-careful.sh  # Hook 脚本
│   └── SKILL.md
└── scripts/
    └── gen-skill-docs.ts   # 模板生成器
```

### 最小 Skill 结构

以 `freeze/SKILL.md.tmpl` 为例：

```markdown
---
name: freeze
version: 0.1.0
description: |
  Restrict file edits to a specific directory for the session.
  Use when asked to "freeze", "restrict edits", or "lock down edits".
allowed-tools:
  - Bash
  - Read
  - AskUserQuestion
hooks:
  PreToolUse:
    - matcher: "Edit"
      hooks:
        - type: command
          command: "bash ${CLAUDE_SKILL_DIR}/bin/check-freeze.sh"
---

# /freeze — Restrict Edits to a Directory

Lock file edits to a specific directory...

## Setup

Ask the user which directory to restrict edits to...
```

结构拆解：
1. **YAML Frontmatter**（`---` 之间）- 元数据和配置
2. **Markdown 正文** - 给 Agent 的指令内容
3. **代码块** - Agent 需要执行的 bash 命令

---

## Frontmatter 元数据

### name（必需）

Skill 的唯一标识符。用于：
- Agent 匹配用户调用 `/freeze`
- 遥测日志记录
- 错误消息显示

```yaml
name: freeze
```

### version（推荐）

语义化版本号。用于：
- 升级检测
- 兼容性判断

```yaml
version: 0.1.0
```

### description（关键）

**这是 Agent 理解"何时触发"的核心字段。**

```yaml
description: |
  Restrict file edits to a specific directory for the session.
  Use when asked to "freeze", "restrict edits", "only edit this folder",
  or "lock down edits".
```

Agent 的匹配逻辑：
1. 用户说 "freeze edits to src/"
2. Agent 扫描所有 skill 的 description
3. 发现 "freeze" 关键词匹配
4. 加载该 skill 并执行

**写法要点：**
- 第一句：描述功能（Agent 理解 skill 做什么）
- 后续句子：列出触发短语（Agent 匹配用户意图）
- 使用自然语言，不要用正则

### allowed-tools（权限控制）

声明该 skill 可以使用的工具：

```yaml
allowed-tools:
  - Bash
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - AskUserQuestion
  - WebSearch
```

**安全意义：**
- Agent 执行 skill 时，只能使用声明的工具
- 未声明的工具调用会被拒绝
- 限制 skill 的"能力边界"

### hooks（高级功能）

注入工具调用前后的检查逻辑：

```yaml
hooks:
  PreToolUse:
    - matcher: "Bash"
      hooks:
        - type: command
          command: "bash ${CLAUDE_SKILL_DIR}/bin/check-careful.sh"
          statusMessage: "Checking for destructive commands..."
```

含义：
- `PreToolUse`: 在工具调用**之前**执行
- `matcher: "Bash"`: 只匹配 Bash 工具调用
- `command`: 执行的脚本路径
- 脚本返回 `{"permissionDecision": "ask"}` 会暂停并询问用户

---

## 模板变量系统

### 为什么需要模板变量？

多个 skill 共享相同的基础逻辑：
- **Preamble**: 会话初始化（检测更新、遥测、配置读取）
- **Base Branch Detect**: PR 工作流中检测目标分支
- **Browse Setup**: 检测并构建浏览器二进制

避免在每个 skill 中重复编写，使用 `{{PLACEHOLDER}}` 引入。

### 可用变量

| 变量名 | 内容 | 使用场景 |
|--------|------|----------|
| `{{PREAMBLE}}` | 会话初始化、遥测、配置 | 几乎所有 skill |
| `{{BASE_BRANCH_DETECT}}` | 检测 PR 目标分支 | ship, review, qa |
| `{{BROWSE_SETUP}}` | 浏览器二进制检测 | qa, browse |
| `{{QA_METHODOLOGY}}` | QA 测试方法论 | qa, qa-only |
| `{{DESIGN_METHODOLOGY}}` | 设计审计方法论 | design-review |
| `{{REVIEW_DASHBOARD}}` | 审查就绪状态面板 | ship, review |
| `{{TEST_BOOTSTRAP}}` | 测试框架初始化 | ship, qa |

### 变量展开流程

`gen-skill-docs.ts` 的工作原理：

```typescript
// 1. 读取模板文件
const tmplContent = fs.readFileSync('ship/SKILL.md.tmpl', 'utf-8');

// 2. 查找所有 {{PLACEHOLDER}}
const placeholders = tmplContent.match(/\{\{(\w+)\}\}/g);
// ['{{PREAMBLE}}', '{{BASE_BRANCH_DETECT}}', ...]

// 3. 解析并替换
const content = tmplContent.replace(/\{\{(\w+)\}\}/g, (match, name) => {
  const resolver = RESOLVERS[name]; // 对应的生成函数
  return resolver(ctx); // 展开为实际内容
});

// 4. 写入 SKILL.md
fs.writeFileSync('ship/SKILL.md', content);
```

### 自定义变量

在 `gen-skill-docs.ts` 中添加：

```typescript
const RESOLVERS: Record<string, (ctx: TemplateContext) => string> = {
  // 已有变量...
  MY_CUSTOM_SECTION: (ctx) => {
    return `## Custom Section\n\nGenerated for ${ctx.skillName}...`;
  },
};
```

然后在模板中使用：

```markdown
{{MY_CUSTOM_SECTION}}
```

---

## Agent 如何发现和加载 Skill

### 发现路径

Agent 按以下顺序搜索 skill：

**Claude Code:**
```
~/.claude/skills/           # 全局安装
.claude/skills/             # 项目本地（覆盖全局）
```

**Codex:**
```
~/.codex/skills/            # 全局安装
.agents/skills/             # 项目本地
```

### 加载流程

```
1. Agent 启动
   ↓
2. 扫描 skills 目录下的所有 SKILL.md 文件
   ↓
3. 解析 frontmatter 中的 name 和 description
   ↓
4. 构建 skill 索引（name → SKILL.md 路径）
   ↓
5. 用户输入 → 关键词匹配 → 加载对应 skill
```

### 触发机制

**显式触发：**
```
用户: /freeze
Agent: 加载 freeze/SKILL.md，执行指令
```

**隐式触发（proactive suggestion）：**
```
用户: I want to test my app
Agent: 扫描 description → 匹配到 qa skill 的 "test this site"
       → 建议用户运行 /qa
```

---

## Agent 如何理解和执行 Skill

### 理解过程

Agent 将 SKILL.md 视为**结构化的上下文指令**：

1. **Frontmatter 解析**
   - `name`: 存储为 skill 标识
   - `description`: 用于意图匹配
   - `allowed-tools`: 设置权限白名单

2. **Markdown 正文解析**
   - 标题结构 → 理解步骤层级
   - 代码块 → 需要执行的命令
   - 列表 → 检查清单
   - 强调文本（**bold**）→ 重要约束

3. **执行计划生成**
   - 将步骤转化为工具调用序列
   - 检查每步的工具权限
   - 预判分支条件

### 执行流程示例

以 `/freeze` 为例：

```
用户: /freeze src/components/

Agent 内部状态:
├── 加载 freeze/SKILL.md
├── 解析指令
└── 生成执行计划:
    1. 调用 Bash: FREEZE_DIR=$(cd "src/components/" && pwd)
    2. 调用 Bash: echo "$FREEZE_DIR/" > ~/.gstack/freeze-dir.txt
    3. 输出: "Edits are now restricted to src/components/"

执行结果:
- Hook 脚本已注册
- 后续 Edit/Write 调用会先执行 check-freeze.sh
```

### 条件分支处理

Skill 中的条件语句：

```markdown
**If test failures:**
1. Show the failure output
2. Ask the user: continue or abort?
```

Agent 理解为：
- 执行测试
- 检查退出码
- 如果非零 → 进入失败分支
- 调用 AskUserQuestion 询问用户

---

## Hook 系统：注入安全检查

### Hook 工作原理

```
用户请求执行: rm -rf /important/data
        ↓
Agent 准备调用 Bash 工具
        ↓
PreToolUse Hook 触发
        ↓
执行 check-careful.sh
        ↓
脚本返回: {"permissionDecision": "ask", "message": "Destructive..."}
        ↓
Agent 暂停，询问用户确认
```

### Hook 脚本结构

`check-careful.sh` 的核心逻辑：

```bash
#!/usr/bin/env bash
# 1. 从 stdin 读取工具调用的 JSON
INPUT=$(cat)

# 2. 提取关键字段
CMD=$(echo "$INPUT" | grep -o '"command"[[:space:]]*:[[:space:]]*"[^"]*"' | ...)

# 3. 检查危险模式
if echo "$CMD" | grep -qE 'rm\s+(-[a-zA-Z]*r|--recursive)'; then
  WARN="Destructive: recursive delete"
fi

# 4. 返回决策
if [ -n "$WARN" ]; then
  printf '{"permissionDecision":"ask","message":"%s"}\n' "$WARN"
else
  echo '{}'  # 允许执行
fi
```

### 返回值含义

| permissionDecision | 行为 |
|-------------------|------|
| `{}` 或无返回 | 允许执行 |
| `{"permissionDecision": "ask"}` | 暂停，询问用户 |
| `{"permissionDecision": "deny"}` | 拒绝执行 |

### Hook 类型

| Hook 时机 | 触发点 | 用途 |
|-----------|--------|------|
| `PreToolUse` | 工具调用前 | 安全检查、权限验证 |
| `PostToolUse` | 工具调用后 | 日志记录、状态更新 |
| `Notification` | 通知事件 | 用户交互回调 |

---

## Skill 复杂度梯度

### Level 1: 最小 Skill（配置型）

**示例：** `freeze`, `careful`

特点：
- 无多步骤工作流
- 主要设置状态/注册 hook
- 代码量 < 50 行

**学习价值：** 理解 skill 基本结构

### Level 2: 单步工作流

**示例：** `review`, `retro`

特点：
- 明确的开始→执行→结束流程
- 使用模板变量（`{{PREAMBLE}}`）
- 代码量 100-200 行

**学习价值：** 理解工作流设计

### Level 3: 多步骤复杂工作流

**示例：** `ship`, `qa`

特点：
- 多阶段执行（Setup → Execute → Verify → Report）
- 条件分支丰富
- 调用其他 skill
- 代码量 300-500 行

**学习价值：** 理解复杂状态管理

### Level 4: 方法论 Skill

**示例：** `design-review`, `office-hours`

特点：
- 包含完整的方法论/检查清单
- 多种执行模式（quick/standard/deep）
- 输出结构化报告
- 代码量 500-1000 行

**学习价值：** 理解如何将人类知识编码为 AI 指令

---

## 最佳实践与设计模式

### 1. 原子化步骤

**Bad:**
```markdown
Run tests and fix any failures.
```

**Good:**
```markdown
## Step 1: Run tests

```bash
npm test
```

If tests fail:
1. Read the failure output
2. Identify the failing test file
3. Read the test file
4. Fix the underlying issue
5. Re-run tests
```

### 2. 明确的退出条件

每个 skill 应定义明确的完成状态：

```markdown
## Completion Status

- **DONE**: All steps completed successfully
- **BLOCKED**: Cannot proceed, state what is blocking
- **NEEDS_CONTEXT**: Missing information, state exactly what is needed
```

### 3. 工具权限最小化

只声明必需的工具：

```yaml
# freeze 只需要这些
allowed-tools:
  - Bash        # 设置状态
  - Read        # 读取配置
  - AskUserQuestion  # 询问目录
```

### 4. 自然语言条件

**Bad:**
```bash
if [ "$BRANCH" = "main" ]; then
  echo "Cannot ship from main"
  exit 1
fi
```

**Good:**
```markdown
If on the base branch or the repo's default branch, **abort**:
"You're on the base branch. Ship from a feature branch."
```

Agent 会理解这个自然语言条件并正确执行。

### 5. 状态持久化

使用文件系统保存跨调用状态：

```bash
# 保存状态
echo "$FREEZE_DIR" > ~/.gstack/freeze-dir.txt

# 读取状态
FREEZE_DIR=$(cat ~/.gstack/freeze-dir.txt 2>/dev/null || echo "")
```

### 6. 用户反馈设计

关键操作后提供清晰反馈：

```markdown
Tell the user: "Edits are now restricted to `<path>/`.
Any Edit or Write outside this directory will be blocked."
```

---

## 调试与开发工作流

### 本地开发

```bash
# 1. 克隆并安装
git clone https://github.com/garrytan/gstack.git
cd gstack && ./setup

# 2. 编辑模板
vim freeze/SKILL.md.tmpl

# 3. 重新生成
bun run gen:skill-docs

# 4. 验证语法
bun test

# 5. 实际测试
# 在 Claude Code 中运行 /freeze
```

### 调试技巧

**查看 Agent 看到的内容：**
```bash
cat freeze/SKILL.md  # 这是 Agent 读取的文件
```

**检查 hook 是否注册：**
```bash
cat freeze/SKILL.md | grep -A 10 "hooks:"
```

**测试 hook 脚本：**
```bash
echo '{"tool_input":{"command":"rm -rf /data"}}' | bash careful/bin/check-careful.sh
# 预期输出: {"permissionDecision":"ask","message":"[careful] Destructive..."}
```

### 常见问题

**Q: Agent 没有触发我的 skill**

检查 description 中的关键词是否匹配用户输入。添加更多同义词。

**Q: Hook 没有生效**

1. 确认 `hooks:` 在 frontmatter 中正确配置
2. 检查脚本路径是否正确
3. 确保脚本有执行权限：`chmod +x bin/*.sh`

**Q: 模板变量没有展开**

运行 `bun run gen:skill-docs` 重新生成。

---

## 附录：完整 Skill 示例

### 最小完整示例

```markdown
---
name: hello
version: 1.0.0
description: |
  Say hello to the user. Use when asked to "say hello" or "greet me".
allowed-tools:
  - Bash
---

# /hello — Greeting

Say hello to the user.

```bash
echo "Hello! Welcome to gstack."
```

Tell the user: "Greeting complete."
```

### 带配置的完整示例

```markdown
---
name: safe-delete
version: 1.0.0
description: |
  Safely delete files with confirmation. Use when asked to "delete" or "remove" files.
allowed-tools:
  - Bash
  - AskUserQuestion
hooks:
  PreToolUse:
    - matcher: "Bash"
      hooks:
        - type: command
          command: "bash ${CLAUDE_SKILL_DIR}/bin/check-delete.sh"
---

{{PREAMBLE}}

# /safe-delete — Safe File Deletion

Delete files with safety checks.

## Step 1: Confirm

Ask the user which files to delete using AskUserQuestion.

## Step 2: Preview

Show what will be deleted:

```bash
ls -la <files>
```

## Step 3: Delete

After confirmation:

```bash
rm <files>
```

## Status

Report: "Deleted N files."
```

---

## 总结

| 组件 | 作用 | Agent 如何理解 |
|------|------|----------------|
| `name` | 唯一标识 | 调用 `/name` 时加载 |
| `description` | 触发条件 | 匹配用户意图 |
| `allowed-tools` | 权限边界 | 限制可用工具 |
| `hooks` | 安全检查 | 工具调用前后执行脚本 |
| Markdown 正文 | 执行指令 | 转化为工具调用序列 |
| `{{PLACEHOLDER}}` | 共享逻辑 | 构建时展开 |

**核心原则：**
1. Skill 是给 Agent 读的，不是给人读的
2. 自然语言优于代码逻辑
3. 明确的触发条件和退出状态
4. 工具权限最小化
5. Hook 用于安全边界，不用于业务逻辑