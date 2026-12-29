import os as _o;ROOT=_o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))+'/'
import re,sys,subprocess
B=ROOT+'out/'
elf,pcf,fn=sys.argv[1],sys.argv[2],sys.argv[3];th=float(sys.argv[4]) if len(sys.argv)>4 else .3
pc={int(a,16):int(b) for a,b in (l.split() for l in open(pcf))};tot=sum(pc.values())
o=subprocess.run(['arm-none-eabi-objdump','-d',elf,'--disassemble='+fn],capture_output=True,text=True).stdout
s=0
for l in o.split('\n'):
    m=re.match(r'\s*([0-9a-f]+):\t([0-9a-f ]+)\t(.*)',l)
    if m:
        c=pc.get(int(m.group(1),16),0);s+=c
        if c*100/tot>=th:print('%5.2f%% %s %s'%(c*100/tot,m.group(1)[-4:],m.group(3)))
print('total %.1f%%'%(s*100/tot))
