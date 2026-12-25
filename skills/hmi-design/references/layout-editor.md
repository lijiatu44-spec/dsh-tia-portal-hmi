# HMI 布局编辑器与精确布局复现

本参考用于：
- 操作本地布局编辑器；
- 把用户的提交（`latest.json`）严格转成 HMI 概念页；
- 渲染、校验和汇报。

## 位置与启动

- 目录：`E:\work-DSH\RO_EDI_TIA_V21\hmi\concepts\layout_editor\`
  - `index.html`、`editor.css`、`editor.js`
  - `submissions/`
- 服务端：`E:\work-DSH\RO_EDI_TIA_V21\tools\layout_editor_server.py`
- 启动（使用项目 Python，监听本机）：
  ```powershell
  & 'C:\Users\fuuu\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe' `
    'E:\work-DSH\RO_EDI_TIA_V21\tools\layout_editor_server.py' --port 8765
  ```
- 地址：`http://127.0.0.1:8765/`；健康检查 `/api/ping`，读取最新提交 `/api/latest`。
- 现有用户提交只保存在 `submissions/`；**不要删除、覆盖或重写 `latest.json`**。测试提交曾经清理过，用户正式提交必须保留。
- 如果服务未运行，先检查端口并启动；不要杀掉用户的 TIA/WPS/浏览器进程。

## 提交 JSON（`ro-edi-layout/v1`）

当前用户提交文件：`submissions/20261217_155403_MMF156-1_阀位布局.json`，同一内容的 `latest.json` 也保留。

典型结构：

```json
{
  "schema": "ro-edi-layout/v1",
  "name": "MMF156-1 阀位布局",
  "comment": "",
  "canvas": { "width": 1128, "height": 552 },
  "items": [
    { "id": "eq_...", "type": "equipment", "shape": "pressure", "tag": "MMF156-1", "label": "多介质过滤器", "x": 560, "y": 300 },
    { "id": "valve_...", "type": "valve", "tag": "PBFV156-1", "fn": "进水", "state": "open", "orientation": "h", "x": 530, "y": 260 },
    { "id": "sensor_...", "type": "sensor", "tag": "PT156-1", "value": "0.00", "unit": "MPa", "x": 355, "y": 280 }
  ],
  "pipes": [
    { "id": "pipe_...", "points": [[280,340],[440,340]], "style": "main", "arrow": true }
  ]
}
```

当前用户提交的具体值以 `latest.json` 为准；不要凭本参考的示例重建。

- 设备：`type: equipment`，`shape` 含 `pressure`（MMF/ACF 压力罐）、`rawTank`、`softener`、`brine`、`pump` 等。
- 阀门：`type: valve`，包含 `tag`、`fn`（职能）、`state`（`open`/`closed`/`fault`）、`orientation`（`h`/`v`）、`x`、`y`。
- 传感器：`type: sensor`，包含 `tag`、`value`、`unit`、`x`、`y`。
- 管线：`points` 为坐标点数组，`style` 为 `main`/`aux`（若有其它样式按编辑器实际值处理），`arrow` 为真/假。
- 编辑器还可能带有 `io`、文本等域/对象；以当前 `editor.js` 和 `latest.json` 的 schema 为准。
- 当前环境中，用户提交的 MMF 布局为 9 个对象 + 6 条管线；`PBFV156-6` 和 `PT156-2` **没有提交**。

## 从提交生成概念页（严格保留）

生成器：`tools/build_pharma_hmi_filter_exact_preview.py`（读 `submissions/latest.json`）。它使用 P2 模块的辅助函数和页签/图层提示。

规则：

1. **不得移动、拉直或重新分布任何对象。** 阀门中心、储罐中心、泵、传感器、管点都按 JSON 原值。
2. 画布/取景统一采用 1128×552 坐标系；为了让提交的紧凑布局看得清，可以在 `viewBox` 上裁剪放大，但元素坐标不能变。当前精确页的取景为 `viewBox="190 160 590 420"`，只是显示取景。
3. 图层顺序必须是：
   - `layerTank`：储罐/设备图形；泵在 `layerTop` 中（与已有精确页一致）。
   - `layerPipes`：全部提交管路，包括折返、重复段、完整折点；不要替用户“清理”线形。
   - `layerTop`：阀门、泵、传感器。
   - `layerLabels`：位号/职能、罐名、PT 值、箭头等文字标注；白描边确保可读。
4. 使用提交中的标签、阀门状态、PT 数值和管路样式（主流程 teal、辅助灰）；不要添加用户未提交的阀/传感器。
5. 原样保留 MMF 到 ACF 的映射规则：把 `156` 标签换成 `145`、罐名换为“活性炭过滤器”，坐标/管点不变；除非用户重新提交 ACF 布局，否则这是概念映射，不是独立确认。
6. 生成 PNG 后目视检查。用户明确要求严格保留原布局；不能因为标签密集而挪动对象。只能做 viewBox 取景缩放或在标注层调整文字避让。
7. 旧版曾把阀排从罐体周围拉开并被用户要求纠正；该归一化逻辑不得再用。

### 编辑器自身已知的图层问题

`layout_editor/editor.js` 目前仍是 `layerPipes` 先加入、`layerItems` 后加入（管路在设备/阀门下面）。用户明确要求的是：

**储罐/设备图形 < 管路 < 阀门。**

所以：
- 构图页面里必须由最终绘制/生成器保证正确顺序；不要把编辑器的视觉层序照搬成最终 HMI。
- 如果用户要求修布局编辑器本身，需要把设备(罐)移到底层、管路在其上、阀门/仪表类在管路之上，并重新做一次视觉/交互验证。
- 之前生成的精确过滤器页已经在独立 SVG 中用 `layerTank → layerPipes → layerTop → layerLabels` 修正。

## 生成与渲染命令

项目 Python：

```powershell
$py = 'C:\Users\fuuu\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe'
```

当前生成器：

```powershell
& $py 'E:\work-DSH\RO_EDI_TIA_V21\tools\build_pharma_hmi_flow_pretreat.py'
& $py 'E:\work-DSH\RO_EDI_TIA_V21\tools\build_pharma_hmi_flow_roedi.py'
& $py 'E:\work-DSH\RO_EDI_TIA_V21\tools\build_pharma_hmi_filter_exact_preview.py'
& $py 'E:\work-DSH\RO_EDI_TIA_V21\tools\build_pharma_hmi_softener.py'
```

Headless Edge 渲染（**不要用 `$args` 变量名**，它是 PowerShell 自动变量）：

```powershell
$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$name = 'pharma_hmi_flow_pretreat_1280x800'
$outPng = "E:\work-DSH\RO_EDI_TIA_V21\hmi\concepts\$name.png"
$profileDir = Join-Path $env:TEMP ('edge_hmi_' + [guid]::NewGuid().ToString('N').Substring(0,8))
$edgeArgs = @(
  '--headless=new','--disable-gpu','--hide-scrollbars',
  '--window-size=1280,800','--force-device-scale-factor=1',
  "--user-data-dir=$profileDir",
  "--screenshot=$outPng",
  "file:///E:/work-DSH/RO_EDI_TIA_V21/hmi/concepts/$name.html"
)
Remove-Item -LiteralPath $outPng -Force -ErrorAction SilentlyContinue
$proc = Start-Process -FilePath $edge -ArgumentList $edgeArgs -PassThru -WindowStyle Hidden
$proc.WaitForExit(60000) | Out-Null
"exit=$($proc.ExitCode) exists=$(Test-Path -LiteralPath $outPng)"
```

- 必须实际打开/查看 PNG，检查遮挡、裁切、图例和页签；不能只检查文件存在。
- 检查所有页签链接指向的 HTML 是否存在。可用简单 Python 脚本扫描 `class="view-tab"`/`href="pharma_hmi_*.html"` 并 `Path.exists()`。
- 当前五页签必须都存在于同一概念目录，且活动页签正确。

## 汇报格式

- 中文，先说明已按哪份来源生成；列出修改的页面/文件；
- 给出 PNG 预览（Markdown 图片）与 HTML 链接；
- 指出是否仍保留示例数值、是否存在待确认项、是否未修改 TIA；
- 如用户提交新布局/修改，说明已读入的提交文件名与日期。
