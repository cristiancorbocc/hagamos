#!/bin/bash
# Arma un corte del video con Albus. Pasos completos: ESTADO.md ("Video de presentación con Albus: cómo se rearma").
# Uso, desde la carpeta de trabajo (.cache/presentacion-albus, con capturas/ adentro):
#   NUEVO=voz bash <repo>/content/social/presentacion/albus/fuente/render.sh 9x16 1080 1920
#   NUEVO=voz bash <repo>/content/social/presentacion/albus/fuente/render.sh 16x9 1920 1080
# NUEVO: carpeta con datos.json (de datos-nuevos.mjs). Audio: con AUDIO=<archivo> usa ese audio ya mezclado (por
# ejemplo el del video publicado); si no, mezcla NUEVO/voz.mp3 con NUEVO/happy-alley.mp3 al 16 % (como Presentacion.tsx).
# Sale en seg/final-<fmt>.mp4. Corre 4 partes en paralelo; video.mjs cede al event loop para que resvg no pierda memoria.
set -e
F=$(cd "$(dirname "$0")" && pwd)
fmt=$1; W=$2; H=$3
: "${NUEVO:?Falta NUEVO=<carpeta con datos.json>}"
mkdir -p seg
N=$(NUEVO=$NUEVO node -e "import('$F/video.mjs').then(m=>console.log(Math.round(m.TOTAL_OUT*30)))")
P=4; paso=$(( (N + P - 1) / P ))
for i in 0 1 2 3; do
  a=$((i*paso)); b=$(( (i+1)*paso )); [ $b -gt $N ] && b=$N
  ( NUEVO=$NUEVO node --expose-gc "$F/video.mjs" $fmt raw $a $b | ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgba -s ${W}x${H} -r 30 -i - -c:v libx264 -crf 15 -preset slow -pix_fmt yuv420p -x264-params keyint=60 seg/$fmt-$i.mp4 ) &
done
wait
printf "file %s\n" $fmt-0.mp4 $fmt-1.mp4 $fmt-2.mp4 $fmt-3.mp4 > seg/$fmt.txt
if [ -n "$AUDIO" ]; then
  ffmpeg -y -loglevel error -f concat -safe 0 -i seg/$fmt.txt -i "$AUDIO" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest seg/final-$fmt.mp4
  exit 0
fi
# Audio: voz + Happy Alley al 16 % con entrada de 0,5 s y salida de 1,5 s (como Presentacion.tsx del repo), +3 dB y limitador
T=$(node -e "console.log(JSON.parse(require('fs').readFileSync('$NUEVO/datos.json')).total)")
ffmpeg -y -loglevel error -f concat -safe 0 -i seg/$fmt.txt -i $NUEVO/voz.mp3 -i $NUEVO/happy-alley.mp3 \
  -filter_complex "[1:a]aresample=48000,apad[v];[2:a]aresample=48000,atrim=0:$T,asetpts=PTS-STARTPTS,volume=0.16,afade=t=in:d=0.5,afade=t=out:st=$(echo "$T-1.5"|bc):d=1.5[m];[v][m]amix=inputs=2:duration=shortest:normalize=0,volume=3dB,alimiter=limit=0.89:level=false,atrim=0:$T[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest seg/final-$fmt.mp4
