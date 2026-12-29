# film.sh "script" images pas graine nuit [colonnes]
cd "$(dirname "$0")/.."; g++ -O2 -g -w -fpermissive -fsanitize=address,undefined -fno-sanitize=shift -o out/joue tools/joue.cpp 2>&1 | grep error; ./out/joue /tmp/c.ppm "$1" $2 $3 $4 $5; python3 tools/planche.py /tmp/c.ppm /tmp/p.png ${6:-4} 2.5
