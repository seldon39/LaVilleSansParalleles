cd "$(dirname "$0")" && python3 sprites.py && python3 - <<'P'
import json,base64
d=json.load(open('sprites.json'));b=base64.b64encode(open('sprites.png','rb').read()).decode()
open('../src/00_sprites.js','w').write("// Planche des personnages, produite par art/sprites.py\nconst SPRITES="+json.dumps(d,separators=(',',':'))+";\nSPRITES.src='data:image/png;base64,"+b+"';\n")
P
