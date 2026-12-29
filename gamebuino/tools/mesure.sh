# mesure.sh "touches" secondes debut_profil [options de compilation]
cd "$(dirname "$0")/.."; DEFS="$4" python3 build.py 2>&1 | head -12; PROFPC=/tmp/pc.txt ./out/emu out/arm_Ville/VILLE.BIN -t $2 -sd out/sd.img -k "$1" -sym out/arm_Ville/sym.txt -prof $3 -shot out/v -every 1.5 2>&1 | head -${5:-16}
