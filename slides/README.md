# 五分钟单人汇报（第二版，LaTeX 排版修订）

[可编辑 PowerPoint](output/项目汇报.pptx)与[全显放映 PDF](output/项目汇报.pdf)均为 8 页，含未署名封面。单人汇报 5 分钟，另有 3 分钟口头答辩。答辩可按[八个问题](questions.md)准备，按需回看正文，不设备用页。

## 排练

[逐页讲稿](script.md)的引用行只提示动作。[打印版](output/演讲稿.pdf)共两张 A4，每张对应四页课件。按 $x$ 读作“艾克斯”估算，正文约 1049 个口播字。按每分钟约 225 字，目标 4 分 40 秒，留 20 秒翻页和停顿。尚未按本人语速实测。

| 页 | 目标时段 | 讲解要点 |
| --- | --- | --- |
| 1 | 0:00–0:10 | 给出接收串 `1101001` 和至多一错的条件。 |
| 2 | 0:10–0:45 | 三次偶校验定位第 7 位，追问为什么移位后可以沿用同一条规则。 |
| 3 | 0:45–1:35 | 用乘 $x$ 表示循环右移，说明循环码与理想的双向对应。 |
| 4 | 1:35–2:15 | 取理想的原像求生成多项式，用移位基推出维数公式。 |
| 5 | 2:15–2:55 | 选择三次因子，编码 `1000`，用四个基向量验证偶校验。 |
| 6 | 2:55–3:40 | 对照检查结果 `010` 和校验子 `101`，翻回第 7 位，恢复消息。 |
| 7 | 3:40–4:20 | 说明双错为什么会误纠，核对 464 组传输的统计。 |
| 8 | 4:20–4:40 | 用因子次数排除二元四维九位循环码，回扣编码和求余。 |

**第 2 页的两次点击**　起初只看原串。第一次点击显示右移一位的检查结果和候选位置 2、7。第二次点击显示右移两位的检查结果、定位第 7 位的结论和下一问。PDF 一次显示全部内容，按行从上到下讲即可。

已在本机 PowerPoint 和全显 PDF 中逐页核对 8 页内容。只读重开后，已确认第 2 页的 5 个“出现”对象分两组触发，尚未现场点击演练。

## 文件与维护

- [大纲](outline.md)与讲者备注按[第二版报告](../report/报告.md)标注出处。[版式说明](design.md)记录投影尺寸、配色和表格内容。
- **修改内容**　[第 1–4 页](src/first.mjs)和[第 5–8 页](src/last.mjs)保存正文和备注，封面数学符号在 [compose.mjs](src/compose.mjs)。修改公式时，在 `String.raw` 模板字符串内用成对的 `$...$` 标记单行 TeX，再按下文重建。[页面检查](src/pages.mjs)对照[仿真结果表](../results/tables/)核验算例与统计。
- **在 PowerPoint 中调整**　正文和 8 张原生表格中的中文、数字可直接编辑。75 处公式和数学符号均为可移动、缩放的图形，替代文字保存 TeX 源码。表内公式独立叠放在单元格上，移动第 3、5 页表格时需连同公式一起选中。直接修改 PPTX 后也要同步源码。
- **放映与归档**　PPTX 内嵌矢量 SVG 和供旧版软件使用的高清透明 PNG，放映无需安装 TeX。此次仅更新本地文件，未对外提交或同步旧在线课件。第一版和本次修订前的第二版分别保存在项目根目录的 `archive/slides-v1/output/` 和 `archive/slides-v2/output/`。

## 本机重建

在项目根目录 `D:\Mathmatics\Abstract Algebra` 的 PowerShell 7 中依次运行。使用 Codex 附带的 Windows Node.js、本机 PowerPoint 和 WSL2 Ubuntu-24.04。每次选择未使用的版本名，如 `verified-2`。运行时升级后请核对两端的路径。

构建时，Windows Node.js 通过 [math.mjs](src/math.mjs) 自动调用 WSL 的 `/mnt/d/Mathmatics/.venv/bin/python` 运行 [tex_render.py](src/tex_render.py)。XeLaTeX 编译公式并测量字宽、基线，PyMuPDF 将字形转为 SVG 路径并生成透明 PNG。

```powershell
$node = Join-Path $HOME '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe'
$skill = Join-Path $HOME '.codex/plugins/cache/openai-primary-runtime/presentations/26.1216.11921/skills/presentations'
$linuxSkill = '/mnt/c/Users/Dong/.codex/plugins/cache/openai-primary-runtime/presentations/26.1216.11921/skills/presentations'
$edition = 'verified-2'

# 生成 build/ppt-tex/candidate.pptx，再由 PowerPoint 为第 2 页添加动画
& $node slides/src/build.mjs $skill
& ./slides/src/reveal.ps1 -Edition $edition

# 在 WSL 中核验并生成正式候选文件，回到 Windows 只读检查 PPTX，再导出全显 PDF
wsl.exe -d Ubuntu-24.04 --cd '/mnt/d/Mathmatics/Abstract Algebra' --exec /home/dong/.nvm/versions/node/v24.24.0/bin/node slides/src/finalize.mjs $linuxSkill $edition
& $node slides/src/build.mjs $skill "build/ppt-tex/$edition/项目汇报.pptx"
& ./slides/src/reveal.ps1 -Edition $edition -ExportPdf

# 仅当讲稿变动时，单独生成两张 A4
wsl.exe -d Ubuntu-24.04 --cd '/mnt/d/Mathmatics/Abstract Algebra' --exec /mnt/d/Mathmatics/.venv/bin/python -B slides/src/script_pdf.py
```

每步成功后再继续。加动画后仅用 Artifact Tool 重新导入检查，避免二次另存丢失动画。逐页检查 `build/ppt-tex/$edition/` 下的 PPTX 和 PDF。若重建了讲稿，另查 `build/ppt-v2/print/演讲稿.pdf`。确认无误后更新 `slides/output/` 下相应的同名文件。汇报材料中仅将 PPTX 复制到本地 `submission/`，两份 PDF 留作放映和排练。
