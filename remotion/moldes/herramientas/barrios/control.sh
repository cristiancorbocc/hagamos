# mezcla a -14 LUFS y control en paralelo
cd /c/Users/ACER/HAGAMOS_fuentes/youtube-03-san-telmo; B=/c/HAGAMOS_Paquete_Claude_v1.4/remotion/node_modules/@remotion/compositor-win32-x64-msvc; FF=$B/ffmpeg.exe
S=$($FF -hide_banner -i crudo.mp4 -vn -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
g(){ echo "$S" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
$FF -v error -y -i crudo.mp4 -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 -c:a aac -b:a 192k -movflags +faststart san-telmo-historia-y-5-planes.mp4
$FF -hide_banner -i san-telmo-historia-y-5-planes.mp4 2>&1 | grep -E "Duration|Stream"
$FF -hide_banner -i san-telmo-historia-y-5-planes.mp4 -vn -af loudnorm=print_format=summary -f null - 2>&1 | grep -E "Input (Int|True)" &
$FF -hide_banner -i san-telmo-historia-y-5-planes.mp4 -vn -af silencedetect=n=-55dB:d=0.8 -f null - 2>&1 | grep silence_ &
mkdir -p qf2; $FF -v error -i san-telmo-historia-y-5-planes.mp4 -an -r 0.5 -s 500x282 -q:v 4 qf2/%03d.jpg &
wait; ls qf2 | wc -l; ls -la san-telmo*.mp4
