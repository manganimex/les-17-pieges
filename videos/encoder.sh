#!/bin/sh
# Usage : sh encoder.sh source.mp4 philo-01   (dans le dossier videos)
# Crée philo-01.m3u8, philo-01-init.mp4, philo-01-0.m4s, philo-01-1.m4s... et philo-01.jpg
set -e
ffmpeg -nostdin -y -v error -i "$1" -map 0:v:0 -map 0:a:0 -map_metadata -1 -map_chapters -1 -vf "scale=1280:720:flags=bicubic,fps=20" \
 -c:v libx264 -preset veryfast -tune animation -crf 36 -pix_fmt yuv420p -sc_threshold 0 -g 200 -force_key_frames "expr:gte(t,n_forced*10)" \
 -c:a aac -ac 1 -b:a 48k -f hls -hls_time 90 -hls_playlist_type vod -hls_segment_type fmp4 \
 -hls_fmp4_init_filename "$2-init.mp4" -hls_segment_filename "$2-%d.m4s" "$2.m3u8"
ffmpeg -nostdin -y -v error -ss 12 -i "$1" -frames:v 1 -vf scale=640:-2 -q:v 5 "$2.jpg"
