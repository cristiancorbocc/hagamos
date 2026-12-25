FF=/c/HAGAMOS_Paquete_Claude_v1.4/remotion/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe; A=san-telmo-historia-y-5-planes.mp4; O=san-telmo-final.mp4
G="[0:v][1:v]concat=n=2:v=1:a=0[v]"
P="-c:v libx264 -preset medium -b:v 2780k -maxrate 7000k -bufsize 12000k -r 30"
$FF -v error -y -i inicio3.mp4 -ss 33 -i $A -filter_complex "$G" -map "[v]" $P -pass 1 -an -f null - && $FF -v error -y -i inicio3.mp4 -ss 33 -i $A -i $A -filter_complex "$G" -map "[v]" -map 2:a $P -pass 2 -c:a copy -movflags +faststart $O || exit 1
$FF -v error -y -i $O -s 1280x720 -c:v libx264 -crf 27 -preset fast -maxrate 850k -bufsize 1700k -c:a aac -b:a 96k -movflags +faststart ver-celular.mp4 &
mkdir -p qz3; $FF -v error -y -i $O -t 35 -an -r 2 -s 480x270 -q:v 3 qz3/%03d.jpg & 
$FF -hide_banner -i $O 2>&1 | grep -E "Duration|Stream" & $FF -hide_banner -i $O -vn -af loudnorm=print_format=summary -f null - 2>&1 | grep -E "Input (Int|True)" & wait
ls -la $O ver-celular.mp4; python hoja.py qz3 qz3.jpg 8; echo FIN
