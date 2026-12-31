# Les arbres du « Stylized Nature MegaKit » (Quaternius, CC0) : un tronc allégé, et des touffes de feuilles (un quadrilatère chacune).
import trimesh,numpy as np,fast_simplification as fs,json,random
D='/home/claude/assets/brut/opengameart-quaternius-3d-art-2/stylized-nature-megakit/stylized_nature_megakitstandard/glTF/'
R=[]
for i,nt,nq in [(5,230,230),(1,260,250),(4,250,210)]:
    s=trimesh.load(D+f'CommonTree_{i}.gltf',force='scene',process=False);random.seed(i)
    for g in s.geometry.values():
        v=np.asarray(g.vertices,np.float32);f=np.asarray(g.faces)
        if 'Bark' in g.visual.material.name:
            u,inv=np.unique(np.round(v,3),axis=0,return_inverse=True);F=inv.ravel()[f];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
            tv,tf=fs.simplify(u.astype(np.float32),F.astype(np.int32),target_count=nt,agg=6)
        else:
            q=[]
            for a in range(0,len(f),2):
                # les deux triangles d'une touffe : quatre coins, remis dans l'ordre des coordonnées de texture
                ids=list(dict.fromkeys([*f[a],*f[a+1]]))
                P=v[ids];uv=np.asarray(g.visual.uv)[ids]%1.0001
                c=P.mean(0);e1=P[1]-P[0];n=np.cross(P[1]-P[0],P[2]-P[0]);n/=np.linalg.norm(n)+1e-9;r=np.linalg.norm(P-c,axis=1).mean()
                q.append((c,n,r))
            C=np.array([x[0] for x in q]);N=np.array([x[1] for x in q]);r=np.array([x[2] for x in q])
    # choisir des touffes bien réparties : la plus loin des précédentes
    d=np.full(len(C),1e9);k=int(np.argmax(C[:,1]));K=[]
    for _ in range(min(nq,len(C))):K.append(k);d=np.minimum(d,np.linalg.norm(C-C[k],axis=1));k=int(np.argmax(d))
    C,N,r=C[K],N[K],r[K];y0=tv[:,1].min();H=C[:,1].max()+.4-y0
    R.append({'h':round(float(H)*1000),'v':np.round((tv-[0,y0,0])*1000).astype(int).ravel().tolist(),'f':tf.ravel().tolist(),'q':np.round(np.c_[(C-[0,y0,0])*100,N*99]).astype(int).ravel().tolist()})
    print(i,'tronc',len(tf),'touffes',len(K),'hauteur',round(float(H),2),'rayon des touffes',r.mean().round(2),'couronne',C.min(0).round(1),C.max(0).round(1));del s
open('/home/claude/ville/navigateur/src/04_varbres.js','w').write("""// Trois arbres du « Stylized Nature MegaKit » de Quaternius (CC0), allégés : h la hauteur (mm), v et f le tronc, q les touffes de feuilles (centre en cm, normale), les mieux réparties d'abord. Produit par outils/objets/arbres.py : ne pas modifier à la main.
const ARBRES="""+json.dumps(R,separators=(',',':'))+";\n")
