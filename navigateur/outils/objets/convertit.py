# Réduit chaque objet à un petit maillage à couleurs plates, prêt pour le rendu en pixels du jeu.
import trimesh,numpy as np,fast_simplification as fs,json,base64,io,sys,glob
from PIL import Image
B='/home/claude/assets/brut/';K=B+'opengameart-kenney-3d-art/food-kit/kenney_food-kit/Models/GLB format/';E=B+'polyhaven-models-electronics-and-appliances/'
# nom : fichier, triangles visés, hauteur (h) ou largeur (l) en mètres, éclaircissement, axe à garder
from liste import O,VERT
R={}
for n,(f,t,(ax,dim)) in O.items():
    g=glob.glob(glob.escape(f).replace('[*][*]','**').replace('[*]','*').replace('[[]','[') if 0 else f,recursive=True) or [f]
    try:sc=trimesh.load(g[0],force='scene')
    except Exception as e:print(n,'ABSENT',e);continue
    V=[];F=[];C=[];o=0
    for m in sc.dump():
        if not isinstance(m,trimesh.Trimesh) or not len(m.faces):continue
        v=np.asarray(m.vertices);fa=np.asarray(m.faces);col=None;vi=m.visual
        try:
            mat=vi.material;im=getattr(mat,'baseColorTexture',None) or getattr(mat,'image',None);bc=getattr(mat,'baseColorFactor',None)
            if im is not None:
                im=im.convert('RGB');im=im if im.width<=128 or 'Kenney' in f or 'kenney' in f else im.resize((128,128),Image.BOX);A=np.asarray(im);uv=np.asarray(vi.uv)[fa].mean(1)
                x=((uv[:,0]%1)*A.shape[1]).astype(int)%A.shape[1];y=((1-uv[:,1]%1)*A.shape[0]).astype(int)%A.shape[0];col=A[y,x].astype(float)
            elif bc is not None:col=np.tile(np.asarray(bc[:3],float),(len(fa),1))
            else:col=np.tile(np.asarray(mat.main_color[:3],float),(len(fa),1))
        except Exception as e:col=np.full((len(fa),3),150.)
        V.append(v);F.append(fa+o);C.append(col);o+=len(v)
    if not V:print(n,'VIDE');continue
    V=np.vstack(V);F=np.vstack(F);C=np.vstack(C);cen=V[F].mean(1)
    mm=trimesh.Trimesh(V,F,process=False);mm.merge_vertices(merge_tex=True,merge_norm=True);v=np.asarray(mm.vertices,np.float32);fa=np.asarray(mm.faces);n0=len(fa)
    if len(fa)>t*1.6:      # les pièces séparées ne se simplifient pas entre elles : on arrondit d'abord les sommets à une grille, de plus en plus grosse
        ex=(v.max(0)-v.min(0)).max();v0,f0=v,fa
        for g in np.linspace(.012,.09,40):
            q0=np.round((v0-v0.min(0))/(ex*g));u0,ii,inv=np.unique(q0,axis=0,return_index=True,return_inverse=True);inv=np.asarray(inv).ravel();ff=inv[f0];ff=ff[(ff[:,0]!=ff[:,1])&(ff[:,1]!=ff[:,2])&(ff[:,0]!=ff[:,2])];_,k=np.unique(np.sort(ff,1),axis=0,return_index=True);ff=ff[k]
            vv=np.zeros((len(u0),3));np.add.at(vv,inv,v0);vv/=np.bincount(inv,minlength=len(u0))[:,None]
            if len(ff)<t*2.2:break
        v,fa=vv.astype(np.float32),ff
    if len(fa)>t*1.15:v,fa=fs.simplify(v,fa.astype(np.int32),target_count=t,agg=5)
    # couleur de chaque facette : moyenne pondérée des facettes d'origine les plus proches
    from scipy.spatial import cKDTree
    T=cKDTree(cen);d,i=T.query(v[fa].mean(1),k=min(9,len(cen)));i=i.reshape(len(fa),-1);w=1/(d.reshape(len(fa),-1)+1e-5);c=(C[i]*w[...,None]).sum(1)/w.sum(1)[:,None]
    lo,hi=v.min(0),v.max(0);s=dim/((hi-lo)[1] if ax=='h' else max((hi-lo)[0],(hi-lo)[2]));v=(v-[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])*s
    if n in VERT:      # les verts acides de Kenney ramenés aux feuillages du jeu
        m=(c[:,1]>c[:,0]*1.15)&(c[:,1]>=c[:,2]);l=c[m].max(1)/205;c[m]=np.array([104,164,92])*l[:,None]
    c=np.clip(c,0,255);q=(c//16*16+8).astype(int);pal,ix=np.unique(q,axis=0,return_inverse=True);ix=np.asarray(ix).ravel()
    u,inv=np.unique(np.round(v*1000).astype(int),axis=0,return_inverse=True);fa=np.asarray(inv).ravel()[fa];ok=[len(set(x))==3 for x in fa];fa=fa[ok];ix=ix[ok]
    ext=(u.max(0)-u.min(0))/1000;R[n]={'v':u.ravel().tolist(),'f':fa.ravel().tolist(),'c':ix.tolist(),'p':pal.ravel().tolist()}
    print(f'{n:10} {n0:6} -> {len(fa):4} triangles, {len(pal):3} couleurs, {ext[0]:.2f} x {ext[1]:.2f} x {ext[2]:.2f} m')
json.dump(R,open('/home/claude/assets/objets.json','w'),separators=(',',':'));print(len(json.dumps(R,separators=(',',':')))/1024,'Ko')
