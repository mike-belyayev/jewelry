"""Exports every size of both earrings. Needs the CAD command in $CAD; run with cadquery, trimesh, ezdxf, matplotlib."""
import os,re,shutil,subprocess,sys,json,math
from pathlib import Path
import cadquery as cq, trimesh, numpy as np
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.path import Path as MP
from matplotlib.patches import PathPatch
plt.rcParams["font.family"]="DejaVu Sans"; plt.rcParams["svg.fonttype"]="path"
ROOT=Path(__file__).resolve().parent.parent; CAD=os.environ["CAD"]; TMP=Path(os.environ.get("TMPDIR","/tmp"))/"jw"
SIZES=[int(x) for x in os.environ.get("SIZES","28,30,32,35,38,40").split(",")]; T=1.5
def export(name,size,kind="step"):
    d=TMP/f"{name}{size}"; shutil.rmtree(d,ignore_errors=True); shutil.copytree(ROOT/"source",d)
    for p in("hearts","stars"):
        f=d/f"{p}.part.txt"; s=f.read_text(); s2=re.sub(r"param hoop_d = [\d.]+ mm",f"param hoop_d = {size} mm",s,count=1); f.write_text(s2)
    out=TMP/f"{name}{size}.{kind}"; out.unlink(missing_ok=True)
    r=subprocess.run([CAD,"model.export",str(d),json.dumps({"file":str(out),"body":name})],capture_output=True,text=True)
    if not out.exists(): sys.exit(r.stdout+r.stderr)
    return cq.importers.importStep(str(out)).val() if kind=="step" else trimesh.load(str(out))
def xz(v): return v.x,v.z
def section(sol):
    pl=cq.Face.makePlane(200,200,cq.Vector(0,0,0),cq.Vector(0,1,0))
    return pl.intersect(sol).Faces()
def svgpath(w):
    es=w.Edges() if len(w.Edges())==1 else [e for e in cq.Wire.assembleEdges(w.Edges()).Edges()]
    pts=[]; # ordered polyline at 0.005 mm chord, joined end to end
    segs=[]
    for e in es:
        n=1 if e.geomType()=="LINE" else max(8,int(e.Length()/0.08))
        segs.append([xz(e.positionAt(i/n)) for i in range(n+1)])
    cur=segs.pop(0); 
    while segs:
        end=np.array(cur[-1]); best=min(((np.hypot(*(np.array(s[0])-end)),i,0) for i,s in enumerate(segs)),default=None); b2=min((np.hypot(*(np.array(s[-1])-end)),i,1) for i,s in enumerate(segs))
        best=min(best,b2); s=segs.pop(best[1]); 
        if best[0]>0.02: raise RuntimeError(f"gap {best[0]}")
        cur+= (s[::-1] if best[2] else s)[1:]
    return cur
def outline(sol):
    L=[]
    for f in section(sol):
        L.append(svgpath(f.outerWire())); L+= [svgpath(w) for w in f.innerWires()]
    area=lambda l:sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(l,l[1:]+l[:1]))
    # outer loop one way, holes the other, so every program fills it right
    return [l if (area(l)>0)==(i==0) else l[::-1] for i,l in enumerate(L)]
def svg(L,fn,size,fill):
    x=size/2+1; zs=[p[1] for l in L for p in l]; top=max(zs)+1; bot=min(zs)-1; w=2*x; h=top-bot
    d=" ".join("M"+" L".join(f"{a+x:.4f},{top-b:.4f}" for a,b in l)+" Z" for l in L)
    st='fill="#000" fill-rule="evenodd"' if fill else 'fill="none" stroke="#000" stroke-width="0.05"'
    fn.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w:g}mm" height="{h:.3f}mm" viewBox="0 0 {w:g} {h:.4f}"><title>{fn.stem}, 1:1, mm</title><path {st} d="{d}"/></svg>\n')
def dxf(sol,fn):
    import ezdxf
    doc=ezdxf.new("R2010",setup=True); doc.units=4; m=doc.modelspace(); doc.layers.add("OUTLINE")
    a={"layer":"OUTLINE"}
    for f in section(sol):
        for e in f.Edges():
            g=e.geomType()
            if g=="LINE": m.add_line(xz(e.startPoint()),xz(e.endPoint()),a)
            elif g=="CIRCLE":
                c=xz(e.arcCenter()); r=e.radius()
                if e.IsClosed(): m.add_circle(c,r,a)
                else:
                    ang=lambda v:math.degrees(math.atan2(v.z-c[1],v.x-c[0])); s,mid,t=ang(e.startPoint()),ang(e.positionAt(.5)),ang(e.endPoint())
                    if ((mid-s)%360)<((t-s)%360): m.add_arc(c,r,s,t,a)
                    else: m.add_arc(c,r,t,s,a)
            else: m.add_spline([(*xz(e.positionAt(i/40)),0) for i in range(41)],dxfattribs=a)
    doc.saveas(fn)
def patch(L,dz=0,**k):
    v=[];c=[]
    for l in L:
        v+=[(a,b+dz) for a,b in l]+[(0,0)]; c+=[MP.MOVETO]+[MP.LINETO]*(len(l)-1)+[MP.CLOSEPOLY]
    return PathPatch(MP(v,c),**k)
def flatpng(L,fn):
    P=[p for l in L for p in l]; xs=[p[0] for p in P]; zs=[p[1] for p in P]; w=max(xs)-min(xs)+2; h=max(zs)-min(zs)+2
    f=plt.figure(figsize=(w/25.4,h/25.4)); ax=f.add_axes([0,0,1,1]); ax.set_xlim(min(xs)-1,max(xs)+1); ax.set_ylim(min(zs)-1,max(zs)+1); ax.axis("off")
    ax.add_patch(patch(L,fc="k",ec="none",lw=0)); f.savefig(fn,dpi=1200,transparent=False,facecolor="w"); plt.close(f)
NAMES={"hearts":("Maple leaf, two hearts","Кленовый лист, два сердца"),"stars":("Maple leaf, two stars","Кленовый лист, две звезды")}
def drawing(name,size,L,wire,g,stem):
    S=2.6 if size<=32 else 2.3; Y=120 if size<=32 else 128; f=plt.figure(figsize=(297/25.4,210/25.4)); ax=f.add_axes([0,0,1,1]); ax.set_xlim(0,297); ax.set_ylim(0,210); ax.axis("off")
    ax.add_patch(plt.Rectangle((8,8),281,194,fill=False,lw=.8))
    dz=-(size/2+2.4); tr=lambda ox,oy:(lambda a,b:(ox+a*S,oy+b*S))
    A=tr(80,Y); B=tr(176,Y)
    ax.add_patch(patch([[A(a,b+dz) for a,b in l] for l in L],fc="#ead9a8",ec="k",lw=.7))
    m=[e for e in wire]
    for ox,ax0 in((80,0),(176,1)):
        t=trimesh.Trimesh(*m,process=True); 
        q=t.vertices[:,[ax0,2]]; tri=q[t.faces]*S+np.array([ox,Y])
        from shapely.geometry import Polygon; from shapely.ops import unary_union
        u=unary_union([Polygon(x).buffer(.004) for x in tri if abs(np.cross(np.append(x[1]-x[0],0),np.append(x[2]-x[0],0))[2])>1e-6])
        for p in (u.geoms if hasattr(u,"geoms") else [u]): ax.add_patch(patch([list(p.exterior.coords)]+[list(i.coords) for i in p.interiors],fc="#ead9a8",ec="k",lw=.6))
    zt=max(b for l in L for a,b in l)+dz; zb=-size/2+dz
    x0,y0=B(-T/2,zb); ax.add_patch(plt.Rectangle((x0,y0),T*S,(zt-zb)*S,fc="#ead9a8",ec="k",lw=.7))
    def dim(p,q,txt,off,vert=False):
        ax.annotate("",p,q,arrowprops=dict(arrowstyle="<->",lw=.6)); mx,my=(p[0]+q[0])/2,(p[1]+q[1])/2
        ax.text(mx+(off if vert else 0),my+(0 if vert else off),txt,ha="center",va="center",fontsize=8,rotation=90 if vert else 0)
    y=A(0,zb)[1]-6; xl,xr=A(-size/2,0)[0],A(size/2,0)[0]
    for x in(xl,xr): ax.plot([x,x],[y-1,A(0,-size/2+dz+size/2)[1]],lw=.3,c="grey")
    dim((xl,y),(xr,y),f"Ø {size}",-3.5)
    y=B(0,zb)[1]-6; ax.text(B(0,0)[0],y,f"{T} mm",ha="center",fontsize=8)
    wz=m[0][:,2].max(); X=B(11,0)[0]+8; dim((X,B(0,wz)[1]),(X,B(0,zb)[1]),f"{wz-zb:.1f}",4,True)
    ax.text(80,196,"Front / Вид спереди",ha="center",fontsize=9); ax.text(182,196,"Side / Вид сбоку",ha="center",fontsize=9)
    en,ru=NAMES[name]
    rows=[(en,ru),("Material","Материал"),("","585 (14K), Ni-free / без никеля"),("Weight, 1 pc, with lock","Масса 1 шт. с замком"),("",f"585: {g['585']:.2f} g · 750: {g['750']:.2f} g · 925: {g['925']:.2f} g"),("Hoop width / Ширина кольца","1.7 mm"),("Leaf line / Линия листа","1.15 mm"),("Inner line / Внутр. линия","0.95 mm"),("Link ring / Ушко","Ø 4.6, hole/отв. Ø 2.2 mm"),("Lock wire / Проволока замка","Ø 0.8 mm"),("Finish / Отделка","both faces flat, mirror polish"),("","обе стороны плоские, зеркальная полировка"),("Edges / Кромки","R 0.1 mm")]
    yy=188
    for a,b in rows:
        if a and not b.startswith("Мас") and b!="Материал" and (a,b)!=rows[0]: ax.text(228,yy,a,fontsize=6.6,color="#444"); yy-=4; ax.text(228,yy,b,fontsize=7.4); yy-=6
        elif (a,b)==rows[0]: ax.text(228,yy,a,fontsize=9,weight="bold"); yy-=5; ax.text(228,yy,b,fontsize=8); yy-=8
        elif a: ax.text(228,yy,f"{a} / {b}",fontsize=6,color="#444"); yy-=4
        else: ax.text(228,yy,b,fontsize=7 if len(b)<34 else 5.6); yy-=6
    ax.text(228,24,f"Scale / Масштаб {S:g}:1 on A4 · mm",fontsize=7); ax.text(228,19,"Weights are calculated from the model, without\ncasting waste. Have a jeweler check before making.",fontsize=5.6,va="top",color="#444")
    ax.text(12,11.5,"Thread the link ring on first, then bend the wire loop closed. / Сначала надеть ушко, затем закрыть петлю проволоки.",fontsize=7)
    for ext,kw in(("pdf",{}),("svg",{}),("png",{"dpi":200})): f.savefig(f"{stem}-drawing.{ext}",**kw)
    plt.close(f)
RHO={"375":11.2,"500":12.0,"585":13.1,"750":15.5,"916":17.7,"925":10.36}
def main():
    TMP.mkdir(exist_ok=True); wire=export("hearts_wire",30); wm=export("hearts_wire",30,"stl"); info={"sizes":SIZES,"density":RHO,"designs":{}}
    for name in("hearts","stars"):
        info["designs"][name]={}
        for size in SIZES:
            d=ROOT/"models"/name/str(size); shutil.rmtree(d,ignore_errors=True); d.mkdir(parents=True); stem=d/f"maple-{name}-{size}mm"
            s=export(name,size); dz=-(size/2+2.4); vol=s.Volume()+wire.Volume(); bb=s.BoundingBox()
            assert abs(bb.xlen-size)<1e-3 and len(s.Solids())==1 and s.isValid(),(name,size,bb.xlen)
            comp=cq.Assembly(); col=cq.Color(.9,.74,.39); comp.add(s,name="pendant",loc=cq.Location((0,0,dz)),color=col); comp.add(wire,name="lock",color=col); comp.export(f"{stem}.step")
            pm=export(name,size,"stl"); pm.apply_translation((0,0,dz)); assert pm.is_watertight and wm.is_watertight
            both=trimesh.util.concatenate([pm,wm]); both.export(f"{stem}.stl")
            np.savez(TMP/f"{name}{size}.npz",pv=pm.vertices,pf=pm.faces,wv=wm.vertices,wf=wm.faces)
            L=outline(s); svg(L,Path(f"{stem}-outline.svg"),size,False); svg(L,Path(f"{stem}-solid.svg"),size,True); dxf(s,f"{stem}-outline.dxf"); flatpng(L,f"{stem}-flat.png")
            g={k:vol*r/1000 for k,r in RHO.items()}; drawing(name,size,L,(wm.vertices,wm.faces),g,stem)
            info["designs"][name][size]={"volume_mm3":round(vol,3),"height_mm":round(wm.vertices[:,2].max()+size/2-dz,1),"open_pct":round(100*(1-s.Volume()/(math.pi*size*size/4*T)))}
            print(name,size,round(vol,1),{k:round(x,2) for k,x in g.items()},len(L),len(both.faces),flush=True)
    (ROOT/"models"/"models.json").write_text(json.dumps(info,indent=1))
if __name__=="__main__": main()
