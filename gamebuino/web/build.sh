cd "$(dirname "$0")/.."
clang++ --target=wasm32 -std=c++14 -O2 -ffreestanding -fno-exceptions -fno-rtti -fno-threadsafe-statics -nostdlib -w -Iweb/inc -Wl,--no-entry -Wl,--strip-all -Wl,-z,stack-size=131072 -o web/ville.wasm web/wasm.cpp && python3 -c "
import base64
R='web/'
open(R+'index.html','w').write(open(R+'page.html').read().replace('@@WASM@@',base64.b64encode(open(R+'ville.wasm','rb').read()).decode()))"
