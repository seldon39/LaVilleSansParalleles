import json
R=json.load(open('/home/claude/assets/objets.json'))
N={'jar_A_medium':'bocalA','jar_B_medium':'bocalB','jar_C_medium':'bocalC','jar_D_medium':'bocalD','crate':'cageot','table_round_A_small':'gueridon','chair_B':'chaise','ardoiseT':'chevalet','lampeT':'lampe','fl_pA':'tulipeV','fl_pB':'pavotV','fl_pC':'anemoneV','fl_rA':'tulipeR','fl_rB':'pavotR','fl_rC':'anemoneR','fl_yA':'tulipeJ','fl_yB':'pavotJ','fl_yC':'anemoneJ'}
R={N.get(k,k):v for k,v in R.items()}
open('/home/claude/ville/navigateur/src/04_vobjets.js','w').write("""// Les objets modelés, réduits à des facettes de couleur unie : v les sommets (mm), f les triangles, c l'indice de couleur de chacun, p les couleurs.
// Tous sont dans le domaine public (CC0) ; la liste des auteurs est dans LICENCES.md. Produit par outils/objets : ne pas modifier à la main.
const OBJETS="""+json.dumps(R,separators=(',',':'))+";\n");print(len(R),' '.join(R))
