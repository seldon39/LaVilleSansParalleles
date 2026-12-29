cd "$(dirname "$0")/.."; cp Ville/*.h out/bench/; [ -f Ville/Hot.S ] && cp Ville/Hot.S out/bench/; cp tools/bench.ino out/bench/bench.ino
for m in ${1:-0 1}; do DEFS=-DMONDE=$m SUF=$m python3 build.py out/bench/bench.ino 2>&1 | tail -15; ./out/emu out/arm_bench$m/BENCH.BIN -t 6 -sd out/sd.img -sym out/arm_bench$m/sym.txt -prof 2 -shot out/b$m 2>&1 | head -${2:-30}; done
