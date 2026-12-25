# dsh-tia-portal-hmi · 博图 HMI 设计

DeepSeek Harness (DSH) 插件：把 TIA Portal V21 / WinCC Unified 的 HMI 设计技能 `hmi-design` 连同三份参考文档打成一个可安装的插件。

DeepSeek Harness plugin that bundles the `hmi-design` skill for TIA Portal V21 / WinCC Unified HMI design on pharmaceutical water systems: ISA-101 light flows, tank → pipe → valve layering, exact layout-editor coordinates, and RO/EDI review rules.

> 插件只提供设计规则与参考文档：它不会修改 TIA 工程，也不会启动 PLCSIM。

## 安装

- DSH 桌面端：**插件 → 添加插件**，粘贴本仓库地址 `https://github.com/lijiatu44-spec/dsh-tia-portal-hmi`。
- 命令行：

  ```sh
  dsh plugin --profile <profile> add github:lijiatu44-spec/dsh-tia-portal-hmi
  ```

要求 DSH `^0.3.0-rc.5`（见 `package.json` 的 `engines.dsh`）。插件没有依赖、没有构建脚本。

## 它做什么

安装并启用后，`hmi-design` 技能进入 DeepSeek Harness 的技能目录：

- 技能 `hmi-design`（模型与用户都可调用）：HMI 画面设计、修改、审查的规则、工作流和高优先级项目约定，例如储罐 → 管路 → 阀门 → 文字标注的图层顺序、严格保留布局编辑器提交的坐标、WinCC Unified / Classic 的平台边界。
- 随技能打包的参考文档（相对技能基目录）：
  - `references/ro-edi-project.md` — RO/EDI 项目现况、页面清单、未决冲突
  - `references/layout-editor.md` — 布局编辑器、提交 JSON 与精确复现、渲染校验命令
  - `references/github-tia-hmi-skills.md` — TIA Portal / WinCC HMI 的公开技能与 MCP 资料索引

## 使用

1. 在「插件」页确认「博图 HMI 设计」已启用。
2. 直接在会话里提出 HMI 设计、修改或审查任务（例如「按已确认的 MMF156-1 阀位布局生成精确页」）；模型会按技能描述自动加载，也可以明确要求加载 `hmi-design` 技能。
3. 技能加载后会给出技能基目录（`skills/hmi-design/`）：`references/...` 相对基目录读取；技能正文里的 `hmi/...`、`tools/...` 相对 TIA 项目根（本机为 `E:\work-DSH\RO_EDI_TIA_V21`）读取。

在「插件」页停用后，该技能不再注册；重新启用即可恢复。

## 仓库结构

| 路径 | 说明 |
| --- | --- |
| `index.js` | Host 入口：读取 `skills/hmi-design/SKILL.md` 并调用 `ctx.skills.register(...)` |
| `cordis.patch.yml` | bundle 补丁：插入 id 为 `tia-portal-hmi` 的插件行 |
| `skills/hmi-design/` | 技能正文 `SKILL.md` 与 `references/` |
| `locale/{zh,en}.json` | 插件页显示的标题、描述 |
| `icon.svg` | 插件图标（储罐 → 管路 → 阀门） |
| `assets/icon-180.png` | 市场卡片用的 180×180 位图 |

## 范围与限制

- 插件只包含技能说明与参考文档，不含 TIA Openness MCP 服务器。
- 技能不会自行修改 TIA 工程、不会启动 PLCSIM；这类操作仍须用户明确要求，并按技能中的验证门禁执行。
- 参考文档里的路径、日期和冲突记录是 2026-12-24 时点的项目快照；动手前以 TIA 工程现场与用户最新确认核对。
- 技能内容来自原用户技能目录中的 `hmi-design` 并迁入本插件，仅补充了一句「路径基准」说明。

## License

[MIT](LICENSE)
