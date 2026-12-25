# GitHub 上的 TIA Portal / WinCC HMI 技能调研

检索日期：2026-12-24。以下为第三方公开仓库，只记录调研结论和可借鉴的工程原则；未复制外部 skill 代码，也未安装到本机 DSH。使用前核对许可证、版本、依赖和现场影响，不要直接把外部脚本指向真实工程。

## 直接相关的 agent skills

### 1. Czarnak/totally-integrated-claude — `tia-hmi-operations`

- 仓库：https://github.com/Czarnak/totally-integrated-claude
- HMI skill：https://github.com/Czarnak/totally-integrated-claude/blob/main/skills/tia-hmi-operations/SKILL.md
- 许可证：MIT；约 113★；V21 Openness API 基线。
- 内容：C# Openness 的 WinCC Classic + WinCC Unified HMI 实现技能；参考文件覆盖 screens、items、tags、alarms、scripts、connections、logging、runtime settings、plant model 等。
- 亮点：
  - 严格区分 Classic `HmiTarget` 与 Unified `HmiSoftware` 对象模型。
  - 编译/Validate 结果作为门禁；不自动保存，显式授权后才写。
  - 参考文档非常细，适合查 WinCC Unified 对象模型和 Openness 编程。
- 限制：不是视觉设计规范；需要 .NET 4.8、TIA V21 Openness 和 C# 基础；完整插件包含其他技能，`tia-hmi-operations` 依赖 `tia-csharp-common` 等。
- 适用：将来真正用 Openness 自动创建/修改 TIA WinCC Unified 画面、变量、报警时作 API 级参考。

### 2. Maxxis20/tia-portal-skill

- 仓库：https://github.com/Maxxis20/tia-portal-skill
- 许可证：MIT；约 7★；活跃于 2026-12。
- 内容：一个面向 TIA Portal V21 的 Claude skill；用 PowerShell/Openness 建立工程、编译、PLCSIM Advanced 测试，并通过脚本构建 WinCC Unified 操作画面。根目录 `SKILL.md` 同时覆盖 PLC、GRAPH、HMI 和仿真。
- HMI 相关亮点：
  - 有真实可运行的屏幕构建示例：HMI 标签、`HmiItem`、按钮/IO 域/趋势/报警、工厂图形库（`HmiWidget`，如 PumpSymbol/ValveSymbol）、脚本动态化、弹窗和运行画面。
  - 使用 1280×800 的 Unified Comfort Panel（MTP1000）示例。
  - 强调测试闭环：先写源文件、编译、装到模拟 CPU、再测试和截图；明确区分零错误与验证通过。
- 限制：不是纯 HMI 技能，依赖整套 TIA/PLCSIM 环境、Git Bash、Windows 组和许可证；示例面板是 MTP1000，不是我们的 MTP1200；大量脚本不能不经审查直接用于现有工程。
- 适用：查看“真实 WinCC Unified 屏幕如何由 agent 用 Openness 构建”的具体实现模式；当前项目的 PLCSIM 已按要求暂停，不可擅自启动。

### 3. BaByGOTza/Skill_Tia_HMI

- 仓库：https://github.com/BaByGOTza/Skill_Tia_HMI
- 许可证：未发现许可证文件；约 0★。
- 内容：纯知识/路由型 skill，frontmatter 名 `tia-hmi`；路由 Basic、Comfort、Advanced、Professional、Unified；包含 platform selection、engineering workflows、source policy 和 evals，没有自动化代码。
- 亮点：
  - 把 WinCC 五个 family 明确区分，要求核对 TIA 版本、WinCC edition、面板/PC runtime、固件和 PLC 连接。
  - 强调禁止假设数据、禁止将 Comfort 的脚本/API 套到 Unified；引用 Siemens 手册作为依据。
  - 工作流清单覆盖画面、导航、标签、连接、报警、配方、脚本、用户/安全、部署和验证。
- 限制：没有实现能力；没有许可证，不可直接复制代码/全文整合；Star 少，仍应核对内容时效性。
- 适用：作为平台边界、来源政策和工程设计清单的参考。

### 4. arkbsz/siemens-tia-skill-suite — `siemens-wincc-hmi-dev`

- 仓库：https://github.com/arkbsz/siemens-tia-skill-suite
- HMI skill：https://github.com/arkbsz/siemens-tia-skill-suite/blob/main/skills/siemens-wincc-hmi-dev/SKILL.md
- 许可证：MIT；约 23★。
- 内容：WinCC HMI 自动化入口；覆盖画面、变量、报警、Faceplate、导航、SiVArc、CWC、WinCC Unified runtime；有 screen quality target、视觉 AI→WinCC 工程管线、克隆优先队列和验证脚本。
- 亮点：
  - 把 HMI 当作操作站设计，而非只做变量绑定：先做 screen map，状态/模式/联锁/报警/当前步放第一视野；导航稳定；命令与指示分开；复位/配方写入等动作要确认。
  - 支持从参考图规划组件，再转换为可编辑 WinCC 对象。
  - 先克隆/备份再写；强调 Classic 与 Unified 的差别。
- 限制：体系较大，依赖本地插件/脚本、可选生图/Openness 等；需核实目标版本和本地前端安装；不保证与我们 MTP1200 现场一致。
- 适用：补充我们的 HMI 画面结构和设计质量规则。

## MCP / 工具型，非纯 agent skill

- **vaveinn/TIA-HMI-MCP**：https://github.com/vaveinn/TIA-HMI-MCP
  - V21 + WinCC Unified 的 MCP 服务器；创建面板、画面、标签、绑定、布局/对比度/字号/触控目标检查，并能重绘 PNG；README 声称在 V21 + MTP700 Unified Basic 上端到端验证并编译通过。
  - 不是 `SKILL.md` skill；未发现许可证文件；它会使用 TIA Openness，需注意不能对真实工程做未授权写入。
- **bulaofen0036-coder/TIA_Portal_Openness_MCP**：https://github.com/bulaofen0036-coder/TIA_Portal_Openness_MCP
  - 约 545★，MIT；V20/V21 MCP + CLI + skill，覆盖项目、PLC、HMI、编译；仓库内有 `tools/tiaportal-mcp/skill/SKILL.md`。
  - 功能广、文件多；不是专门的 HMI 设计技能。采用前需审查工具集和许可证/依赖。
- **m1rk0z/MCP-Server-TIA-Portal-V21**：https://github.com/m1rk0z/MCP-Server-TIA-Portal-V21
  - MIT，V21 MCP，支持 Classic/Unified；带有 HMI 专项 skill：`tia-hmi-safe-import`、`tia-hmi-tag-address`。
  - 重要工程经验：WinCC Classic 屏幕 XML 导入可能丢失报警视图/配方视图/部分趋势视图（Openness 不导出这些对象）；导入前必须归档并使用 keep-safe 清单。Unified 的屏幕不能像 Classic 那样通过 XML 导入/导出。
- **rtl8125bg-cloud/siemens-tia-hmi-assistant**：https://github.com/rtl8125bg-cloud/siemens-tia-hmi-assistant
  - 中文展示页，V20 / WinCC Unified / 离线 MCP；README 描述 3 个 HMI skills（pagegen、trilingual、oplog batch）。
  - **注意：目前仓库只有 README 文件，没有可用的 skill 源码/实现**；仅作参考理念。

## 官方/生态索引

- **siemens/tia-portal-ai-extensions**：https://github.com/siemens/tia-portal-ai-extensions
  - 西门子官方仓库（MIT，约 34★），目前主要是 TIA Portal Openness 系列 skills；**没有正式的 `wincc-unified-hmi` skill**。
  - HMI 技能的需求 issue：https://github.com/siemens/tia-portal-ai-extensions/issues/14 （2026-12-03 创建，状态 open）。
- **Codyte/awesome-plc-skills**：https://github.com/Codyte/awesome-plc-skills
  - PLC/HMI/工业自动化 agent skills、CLI、MCP 的索引；对找 TIA 生态工具很有用，但列表不是官方认证，部分项目是商业软件。
- **Codyte/Tia-Portal-CLI**（由 awesome list 提及）：商业 CLI + skill，TIA V19–V21、WinCC Classic/Unified，有 dry-run/事务；有 14 天试用。未在本调研中验证其许可与功能，只作备选。

## 对 `hmi-design` 的可借鉴原则（未照抄外部文本）

1. TIA/WinCC 先锁定版本、edition、HMI 型号/固件、目标 runtime 和 PLC 连接；Basic/Comfort/Advanced/Professional/Unified 不混用。
2. Classic `HmiTarget` 和 Unified `HmiSoftware` 是不同对象模型；Openness/脚本/导入导出能力必须分别核实。不要将 Comfort 的 VBScript/C 脚本经验套到 Unified JavaScript。
3. 先备份/克隆；对屏幕、报警、配方、趋势、导航等做影响清单；编译/Validate 是门禁，不是日志。未实际验证的静态、编译、仿真、实机结果要分开说明。
4. HMI 不是安全仪表功能；安全回路、急停与联锁不能依靠 HMI 画面。
5. 画面设计要有稳定的导航、报警/状态条和按工艺分区的布局；命令按钮与指示分开；关键命令确认；不要只靠颜色表达状态；说明当前步、模式、联锁和故障。
6. 可用的屏幕质量检查维度：越界、重叠、触控目标过小（如 <40 px）、字号过小（如 <12 pt）、对比度低（如 <3:1）、未绑定 IO 域、标题超宽、重名。
7. 报警/配方/趋势等对象易在导入导出中丢失：变更前归档，并让现场确认保护清单；Classic 屏幕 XML 导入不能当成无损操作。
8. 许多社区仓库版本较新但星少/无许可证；优先查官方文档、PIA/支持页面和项目实际版本。许可证不明的只能人工参考，不能直接整体复制。
