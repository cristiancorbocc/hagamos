# Instala la importacion diaria de la agenda desde la PC (dueno, 18/12/2026). Se puede correr de nuevo sin problema.
# 1. Copia propia del repo en C:\Users\ACER\HAGAMOS_agenda-pc\repo (solo para este robot).
# 2. Tarea de Windows "Che hagamos - agenda desde la PC": todos los dias 10:00 y, si la PC estaba apagada, al prenderla.
$ErrorActionPreference = 'Stop'
$base = 'C:\Users\ACER\HAGAMOS_agenda-pc'
$repo = Join-Path $base 'repo'
New-Item -ItemType Directory -Force $base | Out-Null
if (-not (Test-Path (Join-Path $repo '.git'))) {
  & git clone -q --depth 50 https://github.com/cristiancorbocc/hagamos.git $repo
  if ($LASTEXITCODE -ne 0) { throw 'no se pudo clonar el repo' }
}
$script = Join-Path $repo 'scripts\agenda-pc\importar-agenda-pc.ps1'
$accion = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$script`""
$cuando = New-ScheduledTaskTrigger -Daily -At '10:00'
$ajustes = New-ScheduledTaskSettingsSet -StartWhenAvailable -ExecutionTimeLimit (New-TimeSpan -Hours 1) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
Register-ScheduledTask -TaskName 'Che hagamos - agenda desde la PC' -Action $accion -Trigger $cuando -Settings $ajustes -Description 'Importa la agenda (Teatrina incluida) desde la PC y la sube a main. Bitacora: C:\Users\ACER\HAGAMOS_agenda-pc\agenda-pc.log' -Force | Out-Null
Write-Output 'ok: tarea "Che hagamos - agenda desde la PC" instalada (diaria 10:00)'
