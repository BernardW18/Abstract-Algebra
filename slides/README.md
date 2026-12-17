# 五分钟单人汇报

[可编辑 PowerPoint](output/项目汇报.pptx)和[放映 PDF](output/项目汇报.pdf)均为 7 页，含封面。现场可用 PDF 应对字体或软件兼容问题。幻灯片中没有答疑备用页，另有 3 分钟口头答辩。

## 排练

用[逐页讲稿](script.md)排练，引用框内是指屏提示。PPT 的讲者备注另有提示和出处。重点看第 2 页留下的疑问，到第 5 页再用接收串的余数分清第二位与第七位。现场只需读出关键的二进制串。

| 目标时间 | 讲到哪里 |
| --- | --- |
| 0:55 | 说清为什么查了两次仍然有两个候选位置 |
| 1:50 | 解释完循环移位和理想的对应，开始选生成多项式 |
| 2:35 | 回到接收串，准备算余数 |
| 3:35 | 恢复消息，开始讨论双错 |
| 4:20 | 用九位码作最后一个对照 |
| 4:40 | 结束汇报，留 20 秒机动 |

这些时间按讲稿估算。若排练超时，先省去第 3、4 页的斜体段落。答辩可按[八个问题](questions.md)准备，按需回看对应的正文页。完整论证见[报告](../report/报告.md)。

## 文件与维护

- [大纲](outline.md)记录各页的问题及取舍，[版式说明](design.md)给出投影尺寸与配色。
- [前五页](src/first.mjs)和[最后两页](src/last.mjs)保存文字、表格、讲者提示和参考出处。[排版函数](src/compose.mjs)绘制封面并设置正文母版。封面沿用报告中的循环移位构图，以单项式表示各个位置。
- [页面检查](src/pages.mjs)对照[仿真结果表](../results/tables/)检查移位、校验子、双错算例和传输统计。[本地构建](src/build.mjs)生成 PPTX 后重新打开检查。项目中的在线稿和本地文件采用相同的页面源码，后续修改不会自动同步。

## 本机重建

在项目根目录的 PowerShell 中，使用带有 `@oai/artifact-tool` 和 `jszip` 的 Codex 配套 Node.js。下面的命令使用此版演示文稿技能目录。若运行时已升级，调整为对应版本的位置。

```powershell
$node = (Get-Command node.exe).Source
$skill = Join-Path $HOME '.codex/plugins/cache/openai-primary-runtime/presentations/26.1216.11921/skills/presentations'
foreach ($file in Get-ChildItem -Path 'slides/src/*.mjs') {
    & $node --check $file.FullName
    if ($LASTEXITCODE -ne 0) { throw $file.Name }
}
& $node slides/src/build.mjs $skill
```

候选文件为 `build/stage5/candidate.pptx`。在 PowerPoint 中检查正文标题、公式上下标及第 2、5、6 页表格，核对七页讲者备注和空白作者字段。用核验后的版本更新 `slides/output/` 的 PPTX，并在 PowerPoint 中导出同名 PDF。单独修改 PPTX 的内容需同步到页面源码，以免重建时丢失。

交付时把检查过的 PPTX、报告 PDF 和仿真 ZIP 复制到本地 `submission/`。放映备份与排练材料保留在本目录。
