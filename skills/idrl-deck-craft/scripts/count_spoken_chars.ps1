<#
.SYNOPSIS
    Count actual Chinese/mixed spoken characters in a Markdown speaker script and estimate delivery time.
.EXAMPLE
    powershell -ExecutionPolicy Bypass -File count_spoken_chars.ps1 -ScriptPath "deck_25min.md" -TargetMinutes 25
#>
param(
    [Parameter(Mandatory = $true)]
    [string]$ScriptPath,

    [double]$TargetMinutes = 0,
    [double]$VideoBufferMinutes = 1.5,
    [switch]$AllLines
)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path -LiteralPath $ScriptPath)) {
    throw "Script file not found: $ScriptPath"
}

$lines = Get-Content -LiteralPath $ScriptPath -Encoding UTF8
if (-not $AllLines) {
    # Extract blockquote spoken paragraphs, skipping top metadata lines like "> **适用版本**：..."
    $lines = $lines | Where-Object {
        $_ -match '^\s*>\s+' -and $_ -notmatch '^\s*>\s+\*\*[^*]{2,12}\*\*[：:]'
    }
}

$raw = ($lines -join "")
# Strip markdown formatting, stage cues in italic parentheses like *(快翻两页)*, and whitespace
$clean = $raw -replace '\*\([^)]*\)\*', '' -replace '\*（[^）]*）\*', '' -replace '[>*`_（）()\[\]—\-·\s]', ''
$chars = $clean.Length

$min180 = [math]::Round($chars / 180.0, 1)
$min190 = [math]::Round($chars / 190.0, 1)
$min200 = [math]::Round($chars / 200.0, 1)
$totalEst = [math]::Round($min190 + $VideoBufferMinutes, 1)

Write-Output ("Spoken chars : {0}" -f $chars)
Write-Output ("Speech only  : {0} min (@180/m) | {1} min (@190/m) | {2} min (@200/m)" -f $min180, $min190, $min200)
Write-Output ("With +{0}m transitions/videos: ~{1} min" -f $VideoBufferMinutes, $totalEst)

if ($TargetMinutes -gt 0) {
    $delta = [math]::Round($totalEst - $TargetMinutes, 1)
    if ([math]::Abs($delta) -le 1.5) {
        Write-Output ("Target check : ON TARGET ({0} min vs target {1} min, delta {2:+#.0;-#.0;0} min)" -f $totalEst, $TargetMinutes, $delta)
    } elseif ($delta -gt 0) {
        $trimChars = [int][math]::Round($delta * 190)
        Write-Output ("Target check : OVER BUDGET by +{0} min (~trim {1} spoken chars)" -f $delta, $trimChars)
    } else {
        Write-Output ("Target check : UNDER BUDGET by {0} min (comfortable pacing margin)" -f $delta)
    }
}
