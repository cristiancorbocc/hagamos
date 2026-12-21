# Importacion de la agenda desde la PC del dueno (dueno, 18/12/2026: "A: desde mi PC").
# Teatrina no le responde al robot de GitHub (servidores de afuera); desde la conexion de la PC si. El importador
# conserva lo leido mientras siga vigente, asi que alcanza con correr esto una vez por dia: suma lo nuevo de Teatrina
# (y del resto de las fuentes) y lo sube a main como el robot de la agenda (mismos archivos, mismas pruebas).
#
# Corre en una copia propia del repo (C:\Users\ACER\HAGAMOS_agenda-pc\repo), nunca en la carpeta de trabajo: esa copia
# es solo de este robot y se pone igual a main al empezar. Sin clave de Firecrawl (no gasta creditos).
# Tarea de Windows "Che hagamos - agenda desde la PC" (diaria 10:00, corre al prender la PC si se la perdio).
# Bitacora: C:\Users\ACER\HAGAMOS_agenda-pc\agenda-pc.log
# Instalar o reinstalar: powershell -ExecutionPolicy Bypass -File scripts\agenda-pc\instalar.ps1
$ErrorActionPreference = 'Continue'
$base = 'C:\Users\ACER\HAGAMOS_agenda-pc'
$repo = Join-Path $base 'repo'
$log = Join-Path $base 'agenda-pc.log'
$nodeDir = 'C:\Users\ACER\.local\node'
$node = Join-Path $nodeDir 'node.exe'
$npm = Join-Path $nodeDir 'npm.cmd'
$env:PATH = "$nodeDir;$env:PATH"
$env:FIRECRAWL_API_KEY = ''
$archivos = @('content/events.json', 'content/curated-events.json', 'src/escapadas/escapadas.ts', 'content/curaduria', 'content/agenda/bitacora.md')

function Escribir([string]$m) { "$(Get-Date -Format 'yyyy-MM-dd HH:mm') $m" | Add-Content -Encoding utf8 $log }
# Nombre propio: una funcion llamada "Git" se llamaria a si misma en vez de git.exe.
function Invoke-Git { & git.exe -C $repo @args 2>&1 | Out-Null; return $LASTEXITCODE }

if (-not (Test-Path (Join-Path $repo '.git'))) { Escribir 'ERROR: falta la copia del repo; correr instalar.ps1'; exit 2 }
Set-Location $repo
# Identidad propia del robot en esta copia (21/12/2026: sin ella el commit fallaba en silencio, el push no subia nada
# y la bitacora decia "ok": Teatrina estuvo 3 dias sin entrar a main y la guia bajo de ~1.800 a ~1.300 planes).
Invoke-Git config user.name 'hagamos-agenda-pc' | Out-Null
Invoke-Git config user.email '41898282+github-actions[bot]@users.noreply.github.com' | Out-Null

for ($intento = 1; $intento -le 3; $intento++) {
  if ((Invoke-Git fetch -q origin main) -ne 0) { Escribir "intento ${intento}: sin conexion con GitHub"; Start-Sleep 60; continue }
  Invoke-Git checkout -q -f -B main origin/main | Out-Null
  Invoke-Git clean -q -fd -- content src | Out-Null

  # Dependencias solo si cambio el package-lock (las pruebas de la agenda las necesitan).
  $huella = (Get-FileHash package-lock.json).Hash
  $marca = Join-Path $base 'lock.txt'
  if (-not (Test-Path node_modules) -or -not (Test-Path $marca) -or (Get-Content $marca) -ne $huella) {
    & $npm ci --silent --no-audit --no-fund 2>&1 | Out-Null
    if ($LASTEXITCODE -ne 0) { Escribir 'ERROR: npm ci fallo'; exit 3 }
    Set-Content -Encoding ascii $marca $huella
  }

  & $node scripts/import-events.ts 2>&1 | Out-Null
  if ($LASTEXITCODE -ne 0) { Escribir "ERROR: el importador salio con $LASTEXITCODE"; exit 4 }
  & $npm run -s test:agenda 2>&1 | Out-Null
  if ($LASTEXITCODE -ne 0) { Escribir 'ERROR: las pruebas de la agenda fallaron; no se sube nada'; exit 5 }

  Invoke-Git add -A -- @archivos | Out-Null
  & git.exe diff --cached --quiet
  if ($LASTEXITCODE -eq 0) { Escribir 'ok: sin cambios'; exit 0 }
  $total = & $node -p "require('./content/events.json').length"
  $teatrina = & $node -p "require('./content/events.json').filter(e=>e.id.startsWith('teatrina-')).length"
  $antes = & git.exe -C $repo rev-parse HEAD
  if ((Invoke-Git commit -q -m "Agenda desde la PC: $total de fuentes abiertas, $teatrina de Teatrina ($(Get-Date -Format 'yyyy-MM-dd'))") -ne 0 -or (& git.exe -C $repo rev-parse HEAD) -eq $antes) {
    Escribir 'ERROR: el commit fallo (identidad de git o archivos); no se sube nada'; exit 6
  }
  # La importacion tarda ~15 minutos y los robots suben a main seguido: primero se suma lo propio sobre el main nuevo;
  # solo si eso choca (otro robot toco la agenda) se vuelve a importar desde cero.
  for ($empuje = 1; $empuje -le 4; $empuje++) {
    if ((Invoke-Git push -q origin HEAD:main) -eq 0) {
      # Solo "ok" si main tiene de verdad este commit.
      Invoke-Git fetch -q origin main | Out-Null
      if ((Invoke-Git merge-base --is-ancestor HEAD origin/main) -eq 0) { Escribir "ok: subido ($total planes, $teatrina de Teatrina)"; exit 0 }
      Escribir "intento ${intento}: el push no dejo el commit en main"
    }
    Start-Sleep 5
    if ((Invoke-Git pull -q --rebase origin main) -ne 0) { Invoke-Git rebase --abort | Out-Null; break }
  }
  Escribir "intento ${intento}: no se pudo subir (choque con otro robot o sin permiso); se repite"
  Start-Sleep 30
}
Escribir 'ERROR: no se pudo subir en 3 intentos'
exit 1
