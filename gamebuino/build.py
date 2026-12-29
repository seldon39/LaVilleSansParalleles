#!/usr/bin/env python3
# GB_DEPS : dossier contenant core1621 (cœur Arduino SAMD 1.6.21), Gamebuino_Gamebuino-META, cmsis et arduino_ArduinoModule-CMSIS-Atmel
# Compile LA VILLE SANS PARALLELES pour la Gamebuino META sans l'IDE Arduino (mêmes sources et mêmes options que l'IDE).
import os,sys,subprocess,glob,hashlib
from concurrent.futures import ThreadPoolExecutor
R=os.path.dirname(os.path.abspath(__file__));H=os.environ.get('GB_DEPS','/home/claude');CORE=H+'/core1621';LIB=H+'/Gamebuino_Gamebuino-META/src'
sk=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else R+'/Ville/Ville.ino';D=os.path.dirname(sk)
name=os.path.basename(sk)[:-4];B=R+'/out/arm_'+name+os.environ.get('SUF','');os.makedirs(B+'/inc/sketch',exist_ok=True)
subprocess.run(['cp',D+'/config-gamebuino.h',B+'/inc/sketch/'],check=True)
cpu=['-mcpu=cortex-m0plus','-mthumb']
defs=['-DF_CPU=48000000L','-DARDUINO=10819','-DARDUINO_SAMD_ZERO','-DARDUINO_ARCH_SAMD','-D__SAMD21G18A__','-D__SKETCH_NAME__="%s.ino"'%name]
defs+=os.environ.get('DEFS','').split()
inc=['-I'+R+'/tools','-I'+B+'/inc','-I'+D,'-I'+CORE+'/cores/arduino','-I'+R+'/variant','-I'+CORE+'/libraries/SPI','-I'+LIB,'-I'+H+'/cmsis','-I'+H+'/arduino_ArduinoModule-CMSIS-Atmel/CMSIS-Atmel/CMSIS/Device/ATMEL']
com=cpu+['-c','-g','-Os','-w','-ffunction-sections','-fdata-sections','-nostdlib','--param','max-inline-insns-single=500','-MMD']
cc=com+['-std=gnu11'];cx=com+['-std=gnu++11','-fno-threadsafe-statics','-fno-rtti','-fno-exceptions','-fpermissive']
src=[f for p in ['*.c','*.cpp','*.S'] for f in glob.glob(CORE+'/cores/arduino/'+p)]+[R+'/variant/variant.cpp']+glob.glob(CORE+'/libraries/SPI/*.cpp')+[f for p in ['**/*.cpp','**/*.c','**/*.S'] for f in glob.glob(LIB+'/'+p,recursive=True)]
src=[f for f in src if not f.endswith(('arduino/Tone.cpp','arduino/Uart.cpp'))]
cfg=hashlib.md5(open(D+'/config-gamebuino.h','rb').read()+' '.join(cx+defs+inc).encode()).hexdigest()[:8]
def one(f):
    o=B+'/'+f.replace('/','_')+'.'+cfg+'.o'
    if os.path.exists(o):return o
    if f.endswith('.cpp'):c=['arm-none-eabi-g++']+cx
    elif f.endswith('.c'):c=['arm-none-eabi-gcc']+cc
    else:c=['arm-none-eabi-gcc']+cpu+['-c','-x','assembler-with-cpp']
    r=subprocess.run(c+defs+inc+[f,'-o',o],capture_output=True,text=True)
    if r.returncode:print(f,r.stderr[:1500]);return None
    return o
with ThreadPoolExecutor(4) as ex:objs=list(ex.map(one,src))
so=B+'/sketch.o'
r=subprocess.run(['arm-none-eabi-g++']+[x for x in cx if x!='-w']+['-w','-x','c++','-include','Arduino.h']+defs+inc+[sk,'-o',so],capture_output=True,text=True)
errs=[l for l in r.stderr.split('\n')]
if r.returncode:print('\n'.join(errs[:60]));sys.exit(1)
if os.environ.get('W'):print(r.stderr[:4000])
if None in objs:sys.exit(1)
if os.path.exists(D+'/Hot.S'):
    hs=B+'/hot.o';r=subprocess.run(['arm-none-eabi-gcc']+cpu+['-c','-x','assembler-with-cpp',D+'/Hot.S','-o',hs],capture_output=True,text=True)
    if r.returncode:print(r.stderr[:3000]);sys.exit(1)
    objs.append(hs)
elf=B+'/'+name+'.elf'
r=subprocess.run(['arm-none-eabi-g++','-Os']+cpu+['-Wl,--gc-sections','-Wl,-Map,'+B+'/'+name+'.map','-T'+R+'/variant/meta.ld','--specs=nano.specs','--specs=nosys.specs','-Wl,--check-sections','-o',elf,so]+objs+['-lm'],capture_output=True,text=True)
if r.returncode:print('\n'.join(l[-260:] for l in r.stderr.split('\n') if 'undefined' in l or 'multiple' in l or 'overflow' in l or 'rror' in l)[:3000]);sys.exit(1)
subprocess.run(['arm-none-eabi-objcopy','-O','binary',elf,B+'/'+name.upper()+'.BIN'],check=True)
open(B+'/sym.txt','w').write(subprocess.run('arm-none-eabi-nm -C '+elf,shell=True,capture_output=True,text=True).stdout.replace('\n         ','\n00000000 '))
print(subprocess.run(['arm-none-eabi-size',elf],capture_output=True,text=True).stdout.split('\n')[1],os.path.getsize(B+'/'+name.upper()+'.BIN'))
