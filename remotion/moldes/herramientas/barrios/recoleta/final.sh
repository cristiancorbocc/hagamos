cd /c/Users/ACER/HAGAMOS_fuentes/youtube-06-recoleta; FF=/c/HAGAMOS_Paquete_Claude_v1.4/remotion/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe; O=recoleta-final.mp4
S=$($FF -hide_banner -i crudo.mp4 -vn -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p'); g(){ echo "$S" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
P="-c:v libx264 -preset medium -b:v 2260k -maxrate 7000k -bufsize 12000k -r 30 -pix_fmt yuv420p"
$FF -v error -y -i crudo.mp4 $P -pass 1 -an -f null - && $FF -v error -y -i crudo.mp4 $P -pass 2 -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 -c:a aac -b:a 192k -movflags +faststart $O || exit 1
$FF -v error -y -i $O -s 1280x720 -c:v libx264 -crf 27 -preset fast -maxrate 720k -bufsize 1400k -c:a aac -b:a 96k -movflags +faststart ver-celular.mp4 &
mkdir -p qz; $FF -v error -y -i $O -an -r 0.5 -s 480x270 -q:v 3 qz/%03d.jpg &
$FF -hide_banner -i $O 2>&1 | grep -E "Duration|Stream" & $FF -hide_banner -i $O -vn -af loudnorm=print_format=summary -f null - 2>&1 | grep -E "Input (Int|True)" & $FF -hide_banner -i $O -vn -af silencedetect=n=-55dB:d=0.8 -f null - 2>&1 | grep silence_ & wait
ls -la $O ver-celular.mp4; python hoja.py qz qz.jpg 12; echo FIN
