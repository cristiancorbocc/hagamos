# Respaldo diario de Che, hagamos al Google Drive de chehagamos@gmail.com (dueño, 17/12/2026).
# Copia espejo de la carpeta del proyecto a la carpeta de Google Drive para escritorio.
# Lo corre la tarea programada "Che hagamos - respaldo Drive" todos los días; se puede correr a mano.
# Uso: powershell -ExecutionPolicy Bypass -File respaldo-drive.ps1 [-Destino "G:\Mi unidad"] [-ConSecretos]

param(
  [string]$Destino = "",
  [switch]$ConSecretos,
  [switch]$Prueba   # solo lista qué copiaría (robocopy /L), no copia nada
)

$ErrorActionPreference = "Continue"
$aqui    = Split-Path -Parent $MyInvocation.MyCommand.Path
$log     = Join-Path $aqui "respaldo.log"
$config  = Join-Path $aqui "config.txt"   # opcional: primera línea = carpeta de Drive; "secretos=si" en otra línea
$origen  = "C:\HAGAMOS_Paquete_Claude_v1.4"
$extras  = @{
  "memoria-claude"          = "C:\Users\ACER\.claude\projects\C--HAGAMOS-Paquete-Claude-v1-4\memory"
  "fuentes-video-comercial" = "C:\Users\ACER\HAGAMOS_fuentes"
  "tareas-programadas-claude" = "C:\Users\ACER\.claude\scheduled-tasks"
}

function Escribir($t) { $l = "{0:dd/MM/yyyy HH:mm}  {1}" -f (Get-Date), $t; Add-Content -Path $log -Value $l -Encoding utf8; Write-Output $l }

# 1) Dónde está el Drive
if (-not $Destino -and (Test-Path $config)) {
  $lineas = Get-Content $config -Encoding utf8
  $ruta = $lineas | Where-Object { $_.Trim() -and $_ -notmatch '^secretos=' } | Select-Object -First 1
  if ($ruta) { $Destino = $ruta.Trim() }
  if ($lineas -match '^secretos=si') { $ConSecretos = $true }
}
if (-not $Destino) {
  $candidatos = @()
  foreach ($letra in (Get-PSDrive -PSProvider FileSystem).Root) {
    $candidatos += (Join-Path $letra "Mi unidad"), (Join-Path $letra "My Drive")
  }
  $candidatos += "$env:USERPROFILE\Mi unidad", "$env:USERPROFILE\My Drive", "$env:USERPROFILE\Google Drive\Mi unidad", "$env:USERPROFILE\Google Drive\My Drive"
  $Destino = $candidatos | Where-Object { Test-Path $_ } | Select-Object -First 1
}
if (-not $Destino -or -not (Test-Path $Destino)) {
  Escribir "SIN DRIVE: no encontré la carpeta de Google Drive para escritorio (¿está instalado y con chehagamos@gmail.com?). No se copió nada."
  exit 2
}

$raiz = Join-Path $Destino "Respaldo compu - Che hagamos"
$base = Join-Path $raiz "HAGAMOS_Paquete_Claude_v1.4"
New-Item -ItemType Directory -Force -Path $base | Out-Null
Escribir "Empieza el respaldo a $raiz"

# 2) Copia espejo de la carpeta, .git incluido (robocopy sube solo lo que cambió; no se copia lo que se regenera solo)
$fuera = @(
  "$origen\node_modules", "$origen\dist", "$origen\.cache", "$origen\.claude\worktrees",
  "node_modules", ".vite", ".wrangler", "__pycache__", "qa-capturas", ".lighthouseci", "test-results", "playwright-report"
)
$archivosFuera = @("*.tmp", "*.tsbuildinfo", "*.lock", "tmp_pack_*", "tmp_idx_*")
if (-not $ConSecretos) { $archivosFuera += ".env", ".env.local", ".env.*.local", ".*_token.tmp", ".*_refresh.tmp" }

$parametros = @($origen, $base, "/MIR", "/R:2", "/W:5", "/FFT", "/NP", "/NFL", "/NDL", "/NJH", "/XJ", "/BYTES") + $(if ($Prueba) { @("/L") } else { @() }) + @("/XD") + $fuera + @("/XF") + $archivosFuera
$salida = & robocopy @parametros
$codigo = $LASTEXITCODE
if ($Prueba) { $salida | Where-Object { $_ -match '\S' } | Select-Object -Last 6; exit 0 }
if ($codigo -lt 8) { Escribir "Carpeta del proyecto: ok (robocopy $codigo)" } else { Escribir "Carpeta del proyecto: FALLÓ (robocopy $codigo)" }

# 3) Memoria de Claude y fuentes de videos
foreach ($nombre in $extras.Keys) {
  $o = $extras[$nombre]
  if (Test-Path $o) {
    & robocopy $o (Join-Path $raiz $nombre) /MIR /R:2 /W:5 /FFT /NP /NFL /NDL /NJH /XJ | Out-Null
    if ($LASTEXITCODE -lt 8) { Escribir "$nombre`: ok" } else { Escribir "$nombre`: FALLÓ ($LASTEXITCODE)"; $codigo = 8 }
  }
}

# 4) Constancia visible en el Drive
$secretos = if ($ConSecretos) { "incluidos" } else { "NO incluidos (.env.local queda solo en la compu)" }
@"
Último respaldo: $(Get-Date -Format 'dd/MM/yyyy HH:mm')
Origen: $origen
Secretos: $secretos
Para recuperar: copiar la carpeta HAGAMOS_Paquete_Claude_v1.4 a C:\ (trae el .git con todo el historial)
y correr npm ci adentro (node_modules, dist y las copias de trabajo no se respaldan: se rehacen solas).
"@ | Set-Content -Path (Join-Path $raiz "LEEME - ultimo respaldo.txt") -Encoding utf8

Escribir ("Terminó " + $(if ($codigo -lt 8) { "BIEN" } else { "CON ERRORES" }))
if ($codigo -lt 8) { exit 0 } else { exit 1 }
