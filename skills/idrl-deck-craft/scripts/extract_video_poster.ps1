<#
.SYNOPSIS
    Extract a real decoded PNG poster frame from an MP4 video on Windows using native WPF MediaPlayer (zero ffmpeg/OpenCV required).
.EXAMPLE
    powershell -ExecutionPolicy Bypass -File extract_video_poster.ps1 -VideoPath "C:\path\demo.mp4" -OutPng "C:\path\poster.png" -AtSeconds 8
#>
param(
    [Parameter(Mandatory = $true)]
    [string]$VideoPath,

    [Parameter(Mandatory = $true)]
    [string]$OutPng,

    [double]$AtSeconds = 5.0,
    [int]$MaxWidth = 1280,
    [int]$TimeoutMs = 15000
)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path -LiteralPath $VideoPath)) {
    throw "Video file not found: $VideoPath"
}

$fullVideo = (Resolve-Path -LiteralPath $VideoPath).Path
$outDir = Split-Path -Parent $OutPng
if ($outDir -and -not (Test-Path -LiteralPath $outDir)) {
    New-Item -ItemType Directory -Force -Path $outDir | Out-Null
}

Add-Type -AssemblyName PresentationCore
Add-Type -AssemblyName PresentationFramework
Add-Type -AssemblyName WindowsBase

$player = New-Object System.Windows.Media.MediaPlayer
$player.ScrubbingEnabled = $true
$player.Volume = 0
$player.Open([Uri]$fullVideo)

$sw = [System.Diagnostics.Stopwatch]::StartNew()
while (($player.NaturalVideoWidth -eq 0 -or -not $player.NaturalDuration.HasTimeSpan) -and $sw.ElapsedMilliseconds -lt $TimeoutMs) {
    Start-Sleep -Milliseconds 100
}
if ($player.NaturalVideoWidth -eq 0) {
    $player.Close()
    throw "Timed out decoding video dimensions for: $fullVideo"
}

$durSec = $player.NaturalDuration.TimeSpan.TotalSeconds
$seekSec = [Math]::Min($AtSeconds, [Math]::Max(0.5, $durSec * 0.35))
$player.Position = [TimeSpan]::FromSeconds($seekSec)
$player.Play()
Start-Sleep -Milliseconds 350
$player.Pause()
Start-Sleep -Milliseconds 300

$natW = [int]$player.NaturalVideoWidth
$natH = [int]$player.NaturalVideoHeight
if ($natW -gt $MaxWidth) {
    $scale = $MaxWidth / [double]$natW
    $outW = $MaxWidth
    $outH = [int][Math]::Round($natH * $scale)
} else {
    $outW = $natW
    $outH = $natH
}

$dv = New-Object System.Windows.Media.DrawingVisual
$dc = $dv.RenderOpen()
$dc.DrawVideo($player, (New-Object System.Windows.Rect(0, 0, $outW, $outH)))
$dc.Close()

$rtb = New-Object System.Windows.Media.Imaging.RenderTargetBitmap($outW, $outH, 96, 96, [System.Windows.Media.PixelFormats]::Pbgra32)
$rtb.Render($dv)

$encoder = New-Object System.Windows.Media.Imaging.PngBitmapEncoder
$encoder.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($rtb))

$fs = [System.IO.File]::Open($OutPng, [System.IO.FileMode]::Create)
try {
    $encoder.Save($fs)
} finally {
    $fs.Close()
    $player.Close()
}

Write-Output "Extracted poster: $OutPng (${outW}x${outH} at ${seekSec}s / total $([Math]::Round($durSec, 1))s)"
