# Respaldo diario de Che, hagamos al Google Drive de chehagamos@gmail.com (dueño, 17/12/2026).
# Copia espejo de la carpeta del proyecto a la carpeta de Google Drive para escritorio.
# Lo corre la tarea programada "Che hagamos - respaldo Drive" todos los días; se puede correr a mano.
# 22/12/2026: ya no copia .git (pesaba 10,6 GB y llenó los 15 GB del Drive; el historial está en GitHub). En su lugar
# sin-github.mjs guarda lo que todavía no se subió. Tampoco copia temporales de video. Además rehace el ZIP para
# replicar el proyecto en otra provincia (paquete-provincias.mjs) y avisa en pantalla si el Drive se llena.
# 30/12/2026: los videos de redes que ya están en GitHub ($conVideos) no se copian: eran 4,4 GB y llenaban el Drive.
# Uso: powershell -ExecutionPolicy Bypass -File respaldo-drive.ps1 [-Destino "G:\Mi unidad"] [-ConSecretos]

param(
  [string]$Destino = "",
  [switch]$ConSecretos,
  [switch]$Prueba   # solo lista qué copiaría (robocopy /L), no copia nada
)

$ErrorActionPreference = "Continue"
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}
$aqui    = Split-Path -Parent $MyInvocation.MyCommand.Path
$log     = Join-Path $aqui "respaldo.log"
$config  = Join-Path $aqui "config.txt"   # opcional: primera línea = carpeta de Drive; "secretos=si" en otra línea
$origen  = "C:\HAGAMOS_Paquete_Claude_v1.4"
$node    = "C:\Users\ACER\.local\node\node.exe"
$topeGB  = 8      # el respaldo pesa ~5 GB: si pasa de esto, algo creció de más
$extras  = @{
  "memoria-claude"          = "C:\Users\ACER\.claude\projects\C--HAGAMOS-Paquete-Claude-v1-4\memory"
  "fuentes-video-comercial" = "C:\Users\ACER\HAGAMOS_fuentes"
  "tareas-programadas-claude" = "C:\Users\ACER\.claude\scheduled-tasks"
}

function Escribir($t) { $l = "{0:dd/MM/yyyy HH:mm}  {1}" -f (Get-Date), $t; Add-Content -Path $log -Value $l -Encoding utf8; Write-Output $l }

function Avisar($t) {
  Escribir "AVISO: $t"
  try {
    [void][Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime]
    $x = [Windows.UI.Notifications.ToastNotificationManager]::GetTemplateContent([Windows.UI.Notifications.ToastTemplateType]::ToastText02)
    $n = $x.GetElementsByTagName("text")
    [void]$n.Item(0).AppendChild($x.CreateTextNode("Che, hagamos: respaldo del Drive"))
    [void]$n.Item(1).AppendChild($x.CreateTextNode($t))
    $id = "{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\WindowsPowerShell\v1.0\powershell.exe"
    [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($id).Show([Windows.UI.Notifications.ToastNotification]::new($x))
  } catch { Escribir "No pude mostrar el aviso en pantalla: $($_.Exception.Message)" }
}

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

# Carpetas con videos de redes: van aparte, sin los .mp4 que git ya tiene
$conVideos = @("remotion\moldes\auto\salida", "public\redes\v")

# 2) Copia espejo de la carpeta, sin .git (robocopy sube solo lo que cambió; no se copia lo que se regenera solo)
$fuera = @(
  "$origen\.git", "$origen\node_modules", "$origen\dist", "$origen\.cache", "$origen\.claude\worktrees",
  "node_modules", ".cache", ".remotion", ".vite", ".wrangler", "__pycache__", "qa-capturas", ".lighthouseci", "test-results", "playwright-report"
)
$fuera += $conVideos | ForEach-Object { "$origen\$_"; "$base\$_" }   # origen y copia, para que /MIR no las toque
$archivosFuera = @("*.tmp", "*.tsbuildinfo", "*.lock", "tmp_pack_*", "tmp_idx_*")
if (-not $ConSecretos) { $archivosFuera += ".env", ".env.local", ".env.*.local", ".*_token.tmp", ".*_refresh.tmp" }

$parametros = @($origen, $base, "/MIR", "/R:2", "/W:5", "/FFT", "/NP", "/NFL", "/NDL", "/NJH", "/XJ", "/BYTES") + $(if ($Prueba) { @("/L") } else { @() }) + @("/XD") + $fuera + @("/XF") + $archivosFuera
$salida = & robocopy @parametros
$codigo = $LASTEXITCODE
if ($Prueba) { $salida | Where-Object { $_ -match '\S' } | Select-Object -Last 6; exit 0 }
if ($codigo -lt 8) { Escribir "Carpeta del proyecto: ok (robocopy $codigo)" } else { Escribir "Carpeta del proyecto: FALLÓ (robocopy $codigo)" }

# 2 bis) Carpetas con videos: se copia todo menos los .mp4 que ya están en git (uno nuevo sin guardar sí se copia)
foreach ($sub in $conVideos) {
  if (-not (Test-Path "$origen\$sub")) { continue }
  $enGit = @(& git -C $origen ls-files -- ($sub -replace '\\', '/') | Where-Object { $_ -like "*.mp4" } | ForEach-Object { Split-Path -Leaf $_ })
  if ($LASTEXITCODE -ne 0) { Escribir "$sub`: FALLÓ (git)"; $codigo = 8; continue }
  $xf = $archivosFuera + $enGit
  & robocopy "$origen\$sub" "$base\$sub" /MIR /R:2 /W:5 /FFT /NP /NFL /NDL /NJH /XJ /XF $xf | Out-Null
  if ($LASTEXITCODE -ge 8) { Escribir "$sub`: FALLÓ ($LASTEXITCODE)"; $codigo = 8; continue }
  $sobran = @(Get-ChildItem -LiteralPath "$base\$sub" -File -Filter *.mp4 | Where-Object { $enGit -contains $_.Name })
  $mb = ($sobran | Measure-Object Length -Sum).Sum / 1MB
  $sobran | Remove-Item -Force -Confirm:$false
  Escribir ("{0}: ok ({1} videos en GitHub sin copiar; {2} sacados del Drive, {3:N0} MB)" -f $sub, $enGit.Count, $sobran.Count, $mb)
}

# 3) Memoria de Claude y fuentes de videos
foreach ($nombre in $extras.Keys) {
  $o = $extras[$nombre]
  if (Test-Path $o) {
    & robocopy $o (Join-Path $raiz $nombre) /MIR /R:2 /W:5 /FFT /NP /NFL /NDL /NJH /XJ /XD node_modules .cache .remotion | Out-Null
    if ($LASTEXITCODE -lt 8) { Escribir "$nombre`: ok" } else { Escribir "$nombre`: FALLÓ ($LASTEXITCODE)"; $codigo = 8 }
  }
}

# 4) Lo que todavía no está en GitHub (en lugar de copiar todo .git) y el ZIP para replicar en otra provincia
# Los .mjs van al lado de este script: la copia principal del repo suele estar atrasada
$scripts = $aqui
$t = & $node "$scripts\sin-github.mjs" (Join-Path $raiz "sin-github") --repo $origen
if ($LASTEXITCODE -eq 0) { Escribir "Sin GitHub: $t" } else { Escribir "Sin GitHub: FALLÓ"; $codigo = 8 }
$zip = Join-Path $Destino "Che hagamos - para replicar en otra provincia\che-hagamos-para-replicar.zip"
$t = & $node "$scripts\paquete-provincias.mjs" $zip --repo $origen
if ($LASTEXITCODE -eq 0) { Escribir "Paquete para otra provincia: $t" } else { Escribir "Paquete para otra provincia: FALLÓ"; $codigo = 8 }

# 5) Constancia visible en el Drive
$secretos = if ($ConSecretos) { "incluidos" } else { "NO incluidos (.env.local queda solo en la compu)" }
@"
Último respaldo: $(Get-Date -Format 'dd/MM/yyyy HH:mm')
Origen: $origen
Secretos: $secretos
Para recuperar: seguir la sección 9 de INSTRUCTIVO_LLM.md (el historial se baja de GitHub; lo que no estaba en GitHub
está en la carpeta sin-github). node_modules, dist y las copias de trabajo no se respaldan: se rehacen solas.
PRIVADO: esta carpeta tiene claves. Para compartir el proyecto, usar el ZIP de la otra carpeta.
"@ | Set-Content -Path (Join-Path $raiz "LEEME - ultimo respaldo.txt") -Encoding utf8

# 6) Lugar: que la copia salga bien en la compu no quiere decir que haya entrado en el Drive
$gb = ([IO.DirectoryInfo]::new($raiz).EnumerateFiles("*", "AllDirectories") | Measure-Object Length -Sum).Sum / 1GB
$libre = ([IO.DriveInfo]::new((Split-Path -Qualifier $Destino))).AvailableFreeSpace / 1GB
Escribir ("Tamaño: {0:N1} GB; libre en el Drive: {1:N1} GB" -f $gb, $libre)
if ($gb -gt $topeGB) { Avisar ("El respaldo pesa {0:N1} GB y debería pesar unos 5. Pedile a Claude que lo revise." -f $gb) }
elseif ($libre -lt 1) { Avisar "Queda menos de 1 GB en el Drive de chehagamos@gmail.com: vaciá la papelera de Drive." }

Escribir ("Terminó " + $(if ($codigo -lt 8) { "BIEN" } else { "CON ERRORES" }))
if ($codigo -lt 8) { exit 0 } else { exit 1 }
