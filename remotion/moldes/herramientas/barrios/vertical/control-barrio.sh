FF=/c/HAGAMOS_Paquete_Claude_v1.4/remotion/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe
uno(){ k=$1; o=san-telmo-$2.mp4
S=$($FF -hide_banner -i crudo-$k.mp4 -vn -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p'); g(){ echo "$S" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
$FF -v error -y -i crudo-$k.mp4 -c:v libx264 -preset slow -b:v 2800k -maxrate 6000k -bufsize 9000k -pix_fmt yuv420p -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 -c:a aac -b:a 192k -movflags +faststart $o
$FF -hide_banner -i $o -vn -af loudnorm=print_format=summary -f null - 2>&1 | grep -E "Duration|Input (Int|True)"; ls -la $o
mkdir -p n-$k; $FF -v error -y -i $o -an -r 1 -s 270x480 n-$k/%03d.jpg; python hojav.py n-$k n-$k.jpg 11; }
uno dig barrio-instagram & uno dtt barrio-tiktok & wait; echo FIN
