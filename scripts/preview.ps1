# nuxt generate 済みの .output/public をローカル配信する (要 .env)
param([int]$Port = 4173, [switch]$Generate)

$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')

# fnm 管理の Node を PATH に通す (プロファイル未読込のシェル向け)
$fnm = Get-Command fnm -ErrorAction SilentlyContinue
if (-not (Get-Command node -ErrorAction SilentlyContinue) -and $fnm) {
  & $fnm.Source env --shell powershell | Out-String | Invoke-Expression
}

if ($Generate -or -not (Test-Path .output/public/index.html)) {
  npx nuxt generate
}
node scripts/serve-static.mjs .output/public $Port
