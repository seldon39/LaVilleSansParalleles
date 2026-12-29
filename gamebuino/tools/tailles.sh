cd "$(dirname "$0")/.."; arm-none-eabi-nm -S --size-sort -C out/arm_Ville/Ville.elf | python3 -c "
import sys
L=[l.split(None,3) for l in sys.stdin];L=[(int(a[1],16),a[2],a[3].strip()[:60]) for a in L if len(a)==4]
for s,t,n in L[-${1:-64}:]:print(s,t,n)
print('total',sum(a[0] for a in L if a[1] in 'tTrRwWdD'))"
