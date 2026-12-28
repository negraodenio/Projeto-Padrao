<#
.SYNOPSIS
Aplica o padrão de desenvolvimento do Projeto-Padrao a um projeto existente ou novo.

.DESCRIPTION
Copia para o projeto de destino apenas os arquivos de padrão que ainda não existem
(nunca sobrescreve arquivos existentes) e prepara a estrutura openspec/ com o
config.yaml padrão (sem skillsScope: project, pois as skills são globais).

.PARAMETER Target
Diretório do projeto que receberá o padrão.

.PARAMETER Source
Diretório do template. Padrão: pasta pai de scripts/ (o próprio clone do Projeto-Padrao).

.PARAMETER NoOpenSpec
Não cria a estrutura openspec/ (apenas copia os arquivos de padrão).

.EXAMPLE
.\scripts\adopt-standard.ps1 C:\caminho\do\projeto

.EXAMPLE
powershell -ExecutionPolicy Bypass -File .\scripts\adopt-standard.ps1 .\meu-projeto
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true, Position = 0)]
  [string]$Target,

  [string]$Source = '',

  [switch]$NoOpenSpec
)

$ErrorActionPreference = 'Stop'

if (-not $Source) {
  $templateRoot = Split-Path -Parent $PSScriptRoot
  if (-not $templateRoot) {
    throw "Nao foi possivel inferir a pasta do template. Informe -Source <pasta-do-Projeto-Padrao>."
  }
  $Source = $templateRoot
}

if (-not (Test-Path -LiteralPath $Source -PathType Container)) {
  throw "Template não encontrado: $Source"
}
if (-not (Test-Path -LiteralPath $Target)) {
  New-Item -ItemType Directory -Force -Path $Target | Out-Null
}
$Target = (Resolve-Path -LiteralPath $Target).Path
$Source = (Resolve-Path -LiteralPath $Source).Path
if ($Source -eq $Target) {
  throw "O destino não pode ser o próprio template."
}

$standardFiles = @(
  'AGENTS.md',
  'docs/STANDARDS.md',
  'docs/TESTING.md',
  'docs/ARCHITECTURE.md',
  'docs/REVIEW_CHECKLIST.md',
  'docs/PROJECT_KICKOFF.md',
  'docs/GUARDRAILS.md',
  'docs/RELEASING.md',
  'docs/CHANGELOG.md',
  'docs/diagrams/README.md',
  'docs/adr/README.md',
  'docs/adr/0000-template.md',
  'scripts/verify.mjs',
  'scripts/check-commit-msg.mjs',
  '.editorconfig',
  '.gitattributes',
  '.env.example',
  '.pre-commit-config.yaml',
  '.github/CODEOWNERS',
  '.github/dependabot.yml',
  '.github/PULL_REQUEST_TEMPLATE.md',
  '.github/ISSUE_TEMPLATE/bug_report.md',
  '.github/ISSUE_TEMPLATE/feature_request.md',
  '.github/ISSUE_TEMPLATE/config.yml',
  '.github/workflows/ci.yml',
  '.github/workflows/security.yml'
)

$copied = New-Object System.Collections.Generic.List[string]
$kept = New-Object System.Collections.Generic.List[string]

foreach ($rel in $standardFiles) {
  $src = Join-Path $Source $rel
  $dst = Join-Path $Target $rel
  if (-not (Test-Path -LiteralPath $src -PathType Leaf)) { continue }
  if (Test-Path -LiteralPath $dst) {
    $kept.Add($rel)
    continue
  }
  $parent = Split-Path -Parent $dst
  if (-not (Test-Path -LiteralPath $parent)) {
    New-Item -ItemType Directory -Force -Path $parent | Out-Null
  }
  Copy-Item -LiteralPath $src -Destination $dst
  $copied.Add($rel)
}

# .gitignore: copia apenas se o projeto ainda não tiver um.
$gitignoreSrc = Join-Path $Source '.gitignore'
$gitignoreDst = Join-Path $Target '.gitignore'
if (Test-Path -LiteralPath $gitignoreSrc) {
  if (Test-Path -LiteralPath $gitignoreDst) {
    $kept.Add('.gitignore')
  } else {
    Copy-Item -LiteralPath $gitignoreSrc -Destination $gitignoreDst
    $copied.Add('.gitignore')
  }
}

$openspecAvailable = $null -ne (Get-Command openspec -ErrorAction SilentlyContinue)

if (-not $NoOpenSpec) {
  $openspecDir = Join-Path $Target 'openspec'
  $openspecConfig = Join-Path $openspecDir 'config.yaml'
  $createdStructure = $false

  if (-not (Test-Path -LiteralPath $openspecDir)) {
    $createdStructure = $true
    if ($openspecAvailable) {
      & openspec init $Target --tools none --scope global --no-animation | Out-Null
    } else {
      New-Item -ItemType Directory -Force -Path (Join-Path $openspecDir 'specs'), (Join-Path $openspecDir 'changes/archive') | Out-Null
    }
  }

  if ($createdStructure) {
    $templateConfig = Get-Content -LiteralPath (Join-Path $Source 'openspec/config.yaml') -Raw
    $adoptedLines = $templateConfig -split "`n" | Where-Object { $_ -notmatch '^skillsScope:\s*project\s*$' }
    $adoptedConfig = ($adoptedLines -join "`n").TrimEnd("`r", "`n") + "`n"
    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($openspecConfig, $adoptedConfig, $utf8NoBom)
    $copied.Add('openspec/config.yaml')
  } elseif (-not (Test-Path -LiteralPath $openspecConfig)) {
    $kept.Add('openspec/ (existente, sem config.yaml padrão)')
  } else {
    $kept.Add('openspec/config.yaml')
  }

  foreach ($dir in 'specs', 'changes', 'changes/archive') {
    $path = Join-Path $openspecDir $dir
    if (-not (Test-Path -LiteralPath $path)) {
      New-Item -ItemType Directory -Force -Path $path | Out-Null
    }
  }
  foreach ($rel in 'openspec/specs/.gitkeep', 'openspec/changes/archive/.gitkeep') {
    $src = Join-Path $Source $rel
    $dst = Join-Path $Target $rel
    if ((Test-Path -LiteralPath $src) -and -not (Test-Path -LiteralPath $dst)) {
      $parent = Split-Path -Parent $dst
      if (-not (Test-Path -LiteralPath $parent)) {
        New-Item -ItemType Directory -Force -Path $parent | Out-Null
      }
      Copy-Item -LiteralPath $src -Destination $dst
    }
  }
}

Write-Host ''
Write-Host "Padrao aplicado em: $Target"
if ($copied.Count -gt 0) {
  Write-Host "Copiados ($($copied.Count)):"
  $copied | ForEach-Object { Write-Host "  + $_" }
}
if ($kept.Count -gt 0) {
  Write-Host "Mantidos por ja existirem ($($kept.Count)):"
  $kept | ForEach-Object { Write-Host "  = $_" }
}
if (-not $NoOpenSpec -and -not $openspecAvailable) {
  Write-Warning "CLI openspec nao encontrado no PATH; apenas a estrutura openspec/ foi criada."
}
Write-Host ''
Write-Host "Proximos passos: revise os arquivos, crie/ajuste README e LICENSE, rode 'openspec validate --all --strict' e faca commit."
