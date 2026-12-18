# 用 PowerPoint 生成第 2 页的“出现”动画。校验后用 -ExportPdf 回读并导出全显版。
param(
    [switch] $ExportPdf,
    [ValidatePattern('^verified(-[0-9]+)?$')] [string] $Edition = 'verified'
)
$ErrorActionPreference = 'Stop'
$dir = (Resolve-Path (Join-Path $PSScriptRoot '../../build/ppt-tex')).Path
$candidate = Join-Path $dir 'candidate.pptx'
$animated = Join-Path $dir "$Edition-input.pptx"
$final = Join-Path $dir "$Edition/项目汇报.pptx"
$pdf = [IO.Path]::ChangeExtension($final, 'pdf')
$slidePart = 'ppt/slides/slide2.xml'
$names = '右移一位检查', 'Candidate reasoning', '右移两位检查', 'Parity conclusion', 'Next question'
# 每组首项单击时出现，组内其余项与上一项同时出现。
$triggers = 1, 2, 1, 2, 2

function Read-SecondSlideXml([string] $FilePath) {
    $zip = [IO.Compression.ZipFile]::OpenRead($FilePath)
    try {
        $reader = [IO.StreamReader]::new($zip.GetEntry($slidePart).Open())
        try { $reader.ReadToEnd() } finally { $reader.Dispose() }
    } finally { $zip.Dispose() }
}

if ($ExportPdf) {
    if (Test-Path -LiteralPath $pdf) { throw "已有 PDF，请另选版本目录 $pdf" }
    $receipt = Get-Content -LiteralPath (Join-Path $dir "$Edition.json") -Raw | ConvertFrom-Json
    if ((Get-FileHash -LiteralPath $final).Hash -ne $receipt.finalSha256) { throw 'PPTX 与校验回执不符' }
    $work = $final
} else {
    if ((Test-Path -LiteralPath $animated) -or (Test-Path -LiteralPath $final)) {
        throw '该版本已生成，请另选 -Edition verified-2 等新版本。'
    }
    $original = Read-SecondSlideXml $candidate
    if ($original.Contains('<p:timing') -or !$original.EndsWith('</p:cSld></p:sld>')) {
        throw '请传入原始构建的无动画课件。'
    }
    $ids = @{}
    foreach ($shape in ([xml]$original).GetElementsByTagName('p:cNvPr')) {
        $ids[$shape.GetAttribute('name')] = [int]$shape.GetAttribute('id')
    }
    $work = Join-Path $dir ("timeline-" + [guid]::NewGuid() + '.pptx')
    [IO.File]::Copy($candidate, $work)
}

try {
    $app = New-Object -ComObject PowerPoint.Application
    $deck = $app.Presentations.Open($work, $(if ($ExportPdf) { -1 } else { 0 }), 0, 0)
    try {
        if ($deck.Slides.Count -ne 8) { throw '课件应有 8 页' }
        $page = $deck.Slides.Item(2)
        $sequence = $page.TimeLine.MainSequence
        if (!$ExportPdf) {
            if ($sequence.Count -ne 0) { throw '原始课件已有动画' }
            for ($i = 0; $i -lt $names.Count; $i++) {
                $target = $page.Shapes.Item($names[$i])
                if ($target.Id -ne $ids[$names[$i]]) { throw "对象编号变化 $($names[$i])" }
                [void]$sequence.AddEffect($target, 1, 0, $triggers[$i])
            }
        }
        if ($sequence.Count -ne 5) { throw '动画项数不符' }
        for ($i = 0; $i -lt $names.Count; $i++) {
            $effect = $sequence.Item($i + 1)
            if ($effect.Shape.Name -ne $names[$i] -or $effect.EffectType -ne 1 -or
                $effect.Timing.TriggerType -ne $triggers[$i] -or $effect.Exit -ne 0) {
                throw "第 $($i + 1) 项的对象、动作或触发顺序不符"
            }
        }
        if ($ExportPdf) { $deck.SaveAs($pdf, 32) } else { $deck.Save() }
    } finally {
        $deck.Close()
    }
    if ($ExportPdf) {
        if ((Get-FileHash -LiteralPath $final).Hash -ne $receipt.finalSha256) { throw '导出后 PPTX 变化' }
        Write-Output $pdf
        return
    }

    # 只取 PowerPoint 的时间线，保留原文件中的表格、备注、版式及匿名属性。
    $timeline = ([xml](Read-SecondSlideXml $work)).DocumentElement.timing
    $targets = $timeline.GetElementsByTagName('p:spTgt') | ForEach-Object { $_.GetAttribute('spid') }
    if (($targets -join ',') -ne ($ids[$names] -join ',')) { throw '保存后的出现对象顺序变化' }
    $xml = $original.Replace('</p:sld>', $timeline.OuterXml + '</p:sld>')
    [void]([xml]$xml)
    [IO.File]::Copy($candidate, $animated)
    $zip = [IO.Compression.ZipFile]::Open($animated, [IO.Compression.ZipArchiveMode]::Update)
    try {
        $stream = $zip.GetEntry($slidePart).Open()
        try {
            $stream.SetLength(0)
            $stream.Write([Text.Encoding]::UTF8.GetBytes($xml))
        } finally { $stream.Dispose() }
    } finally { $zip.Dispose() }
    Write-Output $animated
} finally {
    if (!$ExportPdf) { Remove-Item -LiteralPath $work }
}
