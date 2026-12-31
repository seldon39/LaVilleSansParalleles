import re
s=open('convertit.py').read()
s=s.replace("from liste import O,VERT","from vol_liste import O\nVERT=set()").replace("/home/claude/assets/objets.json","/home/claude/assets/vol.json")
exec(compile(s,'convertit_vol','exec'))
