# Hyundai i20 (GB, 2014-2020) | blender -b --factory-startup -P models/i20.py   (ya da: python models/i20.py, bpy paketiyle)
# PDEF: 4,04 x 1,73 m, dingil 2,57, beş kapılı gövde. FC5 ve 106 ile aynı yüzey üçgenleme ve doku pişirme yöntemi.
# Eksenler: x sağ, y yukarı, F ileri. Blender'da (x, F, y), oyunda (x, y, -F). Sağ yarı çizilir, sol yarı aynalanır.
import bpy, bmesh, math, os, sys
import numpy as np
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt
HERE = os.path.dirname(os.path.abspath(__file__))
ARG = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
FAST = '--fast' in ARG
RENDER = ARG[ARG.index('--render') + 1] if '--render' in ARG else None
LOD = False
FA, RA, WR, TX = 1.20, -1.37, .31, .75
ARCH, Y0 = .350, .145
def curve(pts):
    """parçalı kübik (PCHIP benzeri, taşma yapmaz) y(x)"""
    p = np.array(sorted(pts), float); X, Y = p[:, 0], p[:, 1]; h = np.diff(X); d = np.diff(Y) / h
    m = np.zeros(len(X)); m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(X) - 1):
        m[i] = 0 if d[i-1] * d[i] <= 0 else 2 * d[i-1] * d[i] / (d[i-1] + d[i])
    def f(x):
        x = np.clip(x, X[0], X[-1]); i = np.clip(np.searchsorted(X, x) - 1, 0, len(h) - 1); t = (x - X[i]) / h[i]
        return (2*t**3-3*t**2+1)*Y[i] + (t**3-2*t**2+t)*h[i]*m[i] + (-2*t**3+3*t**2)*Y[i+1] + (t**3-t**2)*h[i]*m[i+1]
    return f
sst = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))

# ---------------- alt gövde ----------------
PLAN = np.array([(0,2.02),(.34,2.006),(.54,1.968),(.69,1.888),(.782,1.765),(.829,1.58),(.844,1.25),(.838,.7),(.838,0),(.842,-.8),(.846,-1.39),(.838,-1.66),(.808,-1.82),(.742,-1.925),(.58,-1.985),(.31,-2.012),(0,-2.02)])
def spline(P, n=2400):
    P = np.vstack([P[1]*[-1, 1], P, P[-2]*[-1, 1]]); t = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T)**.5)]; out = []
    for i in range(1, len(P) - 2):
        T = np.linspace(t[i], t[i+1], max(8, n // len(P)), endpoint=False)[:, None]; a, b, c, d = P[i-1:i+3]; ta, tb, tc, td = t[i-1:i+3]
        A1 = (tb-T)/(tb-ta)*a+(T-ta)/(tb-ta)*b; A2 = (tc-T)/(tc-tb)*b+(T-tb)/(tc-tb)*c; A3 = (td-T)/(td-tc)*c+(T-tc)/(td-tc)*d
        B1 = (tc-T)/(tc-ta)*A1+(T-ta)/(tc-ta)*A2; B2 = (td-T)/(td-tb)*A2+(T-tb)/(td-tb)*A3; out.append((tc-T)/(tc-tb)*B1+(T-tb)/(tc-tb)*B2)
    return np.vstack(out + [P[-2][None]])
_p = spline(PLAN); _s = np.r_[0, np.cumsum(np.hypot(*np.diff(_p, axis=0).T))]; SL = _s[-1]
_d = np.gradient(_p, _s, axis=0); _n = np.c_[-_d[:, 1], _d[:, 0]]; _n /= np.linalg.norm(_n, axis=1)[:, None]
plan = lambda s: (np.interp(s, _s, _p[:, 0]), np.interp(s, _s, _p[:, 1]))
def pnorm(s):
    nx, nf = np.interp(s, _s, _n[:, 0]), np.interp(s, _s, _n[:, 1]); l = np.hypot(nx, nf); return nx/l, nf/l
sF = lambda F: np.interp(-F, -_p[:, 1], _s)       # yandaki F -> yay uzunluğu
ysh = curve([(2.02,.752),(1.92,.79),(1.75,.832),(1.45,.888),(1.15,.935),(.95,.957),(.5,.968),(-.4,.985),(-1.2,1.008),(-1.7,1.022),(-2.02,1.028)])
def deck(x,F):                                      # kaputta iki yana uzanan kabartma
    c=.50-.20*(F-1.05)
    return ysh(F)+.026*(1-(x/.84)**2)+sst(1.02,1.3,F)*(.011*np.exp(-((x-c)/.05)**2)-.006*np.exp(-((x-c-.10)/.05)**2))
yc = curve([(1.78,.765),(1.5,.80),(1.1,.828),(.5,.850),(-.4,.876),(-1.2,.905),(-1.62,.922),(-2.1,.93)])   # omuz çizgisi
yl = curve([(1,.36),(.6,.385),(-.4,.43),(-.9,.475),(-1.2,.52)])       # kapı altındaki yükselen kıvrım
iF = curve([(.145,.085),(.21,.036),(.30,.012),(.45,0),(.58,.010),(.655,.030),(.72,.056),(.80,.095)])
iR = curve([(.145,.085),(.24,.026),(.38,.002),(.52,0),(.572,.006),(.606,.040),(.66,.046),(.85,.056),(.95,.066),(1.04,.09)])
def iS(y,F):
    d=y-yc(F); on=sst(1.62,1.15,F)*sst(-1.80,-1.55,F); dr=sst(.86,.66,F)*sst(-1.12,-.90,F)
    q=.030*sst(0,.12,d)+.010*np.maximum(d,0)/.12+.010*on*np.exp(-((d+.052)/.036)**2)
    e=y-yl(F); q=q+dr*(.015*np.exp(-((e-.055)/.06)**2)*sst(-.012,.02,e)-.005*np.exp(-((e+.02)/.03)**2))
    return q+.034*(1-sst(.15,.31,y))
RND = lambda s: .03
def wall_top(s):
    x, F = plan(s); nx, nf = pnorm(s); yt = deck(x, F)
    for _ in range(4):
        q = inset(s, yt - .02, F); yt = deck(x-nx*q, F-nf*q)
    return yt - RND(s)
def inset(s, y, F):
    nx, nf = pnorm(s); wf, wr = np.maximum(nf, 0)**2, np.maximum(-nf, 0)**2; ws = 1-wf-wr
    q = wf*iF(y)+wr*iR(y)+ws*iS(y, F)
    for A in (FA, RA):                              # çamurluk dudağı
        r = np.hypot(F-A, y-WR); q = q - ws*.020*np.exp(-np.maximum(r-ARCH-.012, 0)/.045)*sst(.16, .30, y)
    x=plan(s)[0]                                    # bagaj kapağında plaka yuvası
    return q+.017*(nf<-.6)*sst(PLX,PLX-.016,x)*sst(PLY0,PLY0+.016,y)*sst(PLY1,PLY1-.010,y)
PLX, PLY0, PLY1 = .375, .676, .916
VR = .92                                            # v bu değerden sonra omuz yuvarlağı
def wall(s, v):
    s, v = np.asarray(s, float), np.asarray(v, float); x, F = plan(s); nx, nf = pnorm(s); yt = wall_top(s)
    w = np.clip(v/VR, 0, 1); y = Y0 + w*(yt-Y0); ph = np.clip((v-VR)/(1-VR), 0, 1)*math.radians(78); r = RND(s)
    q = inset(s, y, F) + r*(1-np.cos(ph)); y = y + r*np.sin(ph)
    P = np.stack([x-nx*q, F-nf*q, y], -1); e = sst(0, 1, np.clip((v-VR)/(1-VR), 0, 1)); P[..., 2] = P[..., 2]*(1-e)+deck(P[..., 0], P[..., 1])*e; return P  # üst uç kaput/bagaj yüzeyine oturur
vy = lambda s, y: (y-Y0)/(wall_top(s)-Y0)*VR        # yükseklik -> v
WY = .85                                            # v'nin üçgenleme düzlemindeki boyu
def wpoly(pts, n=.03):                              # (s, y) köşeleri -> sık (s, v*WY)
    o = []
    for (a, b), (c, d) in zip(pts, pts[1:] + pts[:1]):
        k = max(1, int(math.hypot(c-a, d-b)/n))
        for i in range(k): t = i/k; s, y = a+(c-a)*t, b+(d-b)*t; o.append((s, float(np.clip(vy(s, y), 0, VR))*WY))
    return o
R = lambda x: SL - np.interp(x, _p[::-1][:900, 0], (SL-_s[::-1])[:900])       # arkada x -> s

# ---------------- cam bölümü ----------------
FM = -.42
def ring(w, Ff, Fr, n, s):                          # s: 0 ön orta .. 1 arka orta
    th = np.asarray(s)*math.pi; c, sn = np.cos(th), np.sin(th)
    x = w*np.abs(sn)**(2/n); F = FM + np.where(c > 0, Ff-FM, FM-Fr)*np.sign(c)*np.abs(c)**(2/n); return x, F
roofY = lambda x,F: 1.432-.075*x*x-.034*(F+.42)**2
# eşit aralık için taban halkasını yay uzunluğuna göre numarala
_th = np.r_[0, np.geomspace(1e-7, .5, 1500)]; _th = np.r_[_th, 1-_th[::-1][1:]]
_rx, _rF = ring(.766, 1.02, -1.862, 6.0, _th); _rs = np.r_[0, np.cumsum(np.hypot(np.diff(_rx), np.diff(_rF)))]; GL = _rs[-1]
VG = .93
def gh(s, v):
    s, v = np.asarray(s, float), np.asarray(v, float); t = np.interp(s, _rs, _th)
    bx, bF = np.interp(s, _rs, _rx), np.interp(s, _rs, _rF); tx, tF = ring(.612, .27, -1.60, 5.6, t)
    w = np.clip(v/VG, 0, 1); ph = np.clip((v-VG)/(1-VG), 0, 1)*math.radians(70); r = .05
    yb = deck(bx, bF); yt = roofY(tx*.94, FM+(tF-FM)*.95) - r*.93; bul = 4*w*(1-w)
    x, F = bx+(tx-bx)*w, bF+(tF-bF)*w; l = np.hypot(tx/.56, (tF-FM)/.9)+1e-6; nx, nf = tx/.56/l, (tF-FM)/.9/l
    k = bul*.022; y = yb+(yt-yb)*w; q = np.clip((v-VG)/(1-VG), 0, 1)
    # cam eğiminden tavana teğet geçiş (ikinci derece Bezier), üst uç tam tavan yüzeyinde
    h = .042; Dx, DF = (tx-bx)/(yt-yb)*h, (tF-bF)/(yt-yb)*h; x1, F1 = tx+Dx, tF+DF; x2, F2 = x1-nx*.05, F1-nf*.05; b1, b2 = 2*q*(1-q), q*q; b0 = (1-q)**2
    X = np.where(q > 0, b0*tx+b1*x1+b2*x2, x+nx*k); Y = np.where(q > 0, b0*tF+b1*F1+b2*F2, F+nf*k*.9); Z = np.where(q > 0, b0*yt+b1*(yt+h)+b2*roofY(x2, F2), y)
    return np.stack([np.maximum(X, 0), Y, Z], -1)
GY = .62
_gs = np.linspace(0, GL, 700); _gv = np.linspace(0, VG, 60); _gP = gh(*np.meshgrid(_gs, _gv))
def ginv(F, y):                                     # yan görünüş (F, y) -> (s, v*GY)
    m = (_gP[..., 0] > .3) & (_gP[..., 0] > .55*_gP[..., 0].max()); d = np.hypot(_gP[..., 1]-F, _gP[..., 2]-y) + (~m)*9
    i, j = np.unravel_index(np.argmin(d), d.shape); s, v = _gs[j], _gv[i]; h1, h2 = _gs[1], _gv[1]
    for _ in range(12):
        c = [(s+a*h1, min(max(v+b*h2, 0), VG)) for a in (-1, -.5, 0, .5, 1) for b in (-1, -.5, 0, .5, 1)]
        e = [math.hypot(*(gh(*q)[1:]-(F, y))) for q in c]; s, v = c[int(np.argmin(e))]; h1 *= .6; h2 *= .6
    return s, v*GY

# ---------------- üçgenleme ----------------
def dens(poly, n, close=True):
    o = []; q = list(poly)
    for a, b in zip(q, q[1:] + (q[:1] if close else [])):
        k = max(1, int(math.dist(a, b)/n)); o += [(a[0]+(b[0]-a[0])*i/k, a[1]+(b[1]-a[1])*i/k) for i in range(k)]
    return o if close else o + [q[-1]]
def inside(p, poly):
    x, y = p; c = False; j = len(poly)-1
    for i in range(len(poly)):
        a, b = poly[i], poly[j]
        if (a[1] > y) != (b[1] > y) and x < (b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]: c = not c
        j = i
    return c
def tri(outer, grid, polys=(), lines=()):
    """outer: dış sınır, polys: bölge çokgenleri, lines: kırım çizgileri -> noktalar, üçgenler, ağırlık merkezleri"""
    V, E = [], []
    def add(L, close):
        b = len(V); V.extend(Vector(p) for p in L); n = len(L); E.extend((b+i, b+(i+1) % n) for i in range(n if close else n-1))
    add(outer, True)
    for p in polys: add(p, True)
    for l in lines: add(l, False)
    fix = np.array([tuple(v) for v in V])
    G = np.array(grid); D = np.full(len(G), 9.)
    for i in range(0, len(fix), 200): D = np.minimum(D, ((G[:, None]-fix[None, i:i+200])**2).sum(2).min(1))
    for p in G[D > (GAP*.42)**2]:
        if inside(p, outer): V.append(Vector(p))
    vv, _, ff, *_ = delaunay_2d_cdt(V, E, [], 0, 1e-6)
    P = np.array([tuple(v) for v in vv]); T = []
    for f in ff:
        if len(f) != 3: continue
        a, b, c = (P[i] for i in f)
        if (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]) < 0: f = f[::-1]
        if inside(P[list(f)].mean(0), outer): T.append(tuple(f))
    return P, np.array(T)
GAP = .045

PARTS = {}                                          # ad -> [noktalar, üçgenler, uv, renk]
def hexc(h): c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]; return [(v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4) for v in c]
def put(name, P, T, col='#ffffff', uv=None, mirror=True, flip=False):
    P = np.asarray(P, float); T = np.asarray(T, int)
    if len(T) == 0: return
    used = np.unique(T); m = np.full(len(P), -1); m[used] = np.arange(len(used)); P, T = P[used], m[T]
    uv = np.zeros((len(P), 2)) if uv is None else np.asarray(uv)[used]
    if flip: T = T[:, ::-1]
    q = PARTS.setdefault(name, []); c = hexc(col); q.append((P, T, uv, c))
    if mirror: q.append((P*[-1, 1, 1], T[:, ::-1], uv, c))
def edges(T):                                       # sınır kenarları, yönlü
    S = {(t[i], t[(i+1) % 3]) for t in T for i in range(3)}; return [(a, b) for a, b in S if (b, a) not in S]
def vnorm(P, T):
    n = np.cross(P[T[:, 1]]-P[T[:, 0]], P[T[:, 2]]-P[T[:, 0]]); N = np.zeros_like(P)
    for i in range(3): np.add.at(N, T[:, i], n)
    return N/(np.linalg.norm(N, axis=1)[:, None]+1e-12)
def recess(name, P, T, d, col, side='#0b0c0e', sidename=None):
    """bölgeyi d kadar içeri al, kenarına duvar ör"""
    N = vnorm(P, T); Q = P-N*d; E = edges(T); put(name, Q, T, col); W = []; b = len(P)
    keep = [(a, c) for a, c in E if abs(P[a, 0])+abs(P[c, 0]) > 1e-4]
    for a, c in keep: W += [(a, a+b, c), (c, a+b, c+b)]
    put(sidename or name, np.vstack([P, Q]), W, side)

# ---- doku yerleşimi: 2048 x 1024, metre başına piksel ----
TW, TH = 2048, 1024
PXM = 310
def uvw(P2): return np.c_[(14+P2[:, 0]*PXM)/TW, (12+P2[:, 1]*PXM)/TH]                 # yan duvar
def uvc(P3): return np.c_[(14+(2.34-P3[:, 1])*PXM)/TW, (365+np.abs(P3[:, 0])*PXM)/TH]  # kaput ve bagaj
def uvg(P2): return np.c_[(14+P2[:, 0]*PXM)/TW, (725+P2[:, 1]*PXM)/TH]
def uvr(P3): return np.c_[(1430+(.30-P3[:, 1])*PXM)/TW, (725+np.abs(P3[:, 0])*PXM)/TH]
GROOVE = []                                         # (piksel çizgisi, genişlik px, derinlik)

# ---- yan duvar bölgeleri (s, y) ----
arch = lambda A, r=ARCH: [(s, v*WY) for s, v in [(float(sF(A+r*math.cos(t))), WR+r*math.sin(t)) for t in np.linspace(math.radians(-27), math.radians(207), 19 if LOD else 41)] for v in [float(np.clip(vy(s, v), 0, VR))]]
def archpoly(A): a = arch(A); return [(a[0][0], -.02)] + a + [(a[-1][0], -.02)]
def rect(a,b,c,d):
    return [(a,c),(b,c),(b,d),(a,d)]
black, gloss = '#141518', '#1a1c20'
Rx = lambda x: float(R(x)); S = lambda F: float(sF(F))
LAMP = [(.375,.650),(.62,.658),(.84,.684),(1.02,.732),(1.15,.795),(1.235,.836),(1.10,.822),(.93,.787),(.74,.755),(.56,.731),(.40,.715)]
HEXO = [(0,.655),(.375,.655),(.585,.455),(.50,.268),(0,.268)]
HEXI = [(0,.640),(.363,.640),(.563,.455),(.488,.285),(0,.285)]
TAIL = [(Rx(.395),.975),(Rx(.43),.905),(Rx(.60),.872),(Rx(.70),.815),(S(-1.86),.772),(S(-1.76),.785),(S(-1.665),.86),(S(-1.56),.955),(S(-1.53),.982),(S(-1.7),.988),(Rx(.70),.99),(Rx(.52),.986)]
REG = [
 ('matte','#101114',.004,LAMP),
 ('head','#ffffff',0,[(.40,.660),(.62,.668),(.84,.695),(1.01,.742),(1.12,.790),(1.10,.797),(.99,.757),(.83,.711),(.62,.683),(.40,.673)]),
 ('chrome','#c3c7cc',0,HEXO),
 ('matte','#0b0c0e',.035,HEXI),
 ('matte',black,.022,[(.665,.318),(.90,.318),(.985,.515),(.93,.530),(.80,.470),(.70,.415)]),
 ('chrome','#8f949b',0,[(.64,.300),(.93,.300),(.925,.311),(.645,.311)]),
 ('matte','#1b1c1f',0,[(0,.158),(.90,.158),(.90,.222),(.62,.222),(.56,.240),(0,.240)]),
 ('matte','#1b1c1f',.004,[(Rx(.62),.158),(SL,.158),(SL,.400),(Rx(.50),.400),(Rx(.60),.360)]),
 ('matte','#26282c',-.0015,[(Rx(.36),.19),(SL,.19),(SL,.285),(Rx(.33),.285)]),
 ('chrome','#8d0f17',.003,[(S(-1.86),.405),(Rx(.56),.392),(Rx(.56),.425),(S(-1.86),.440)]),
 ('chrome','#33060a',.003,TAIL),
 ('chrome','#d9dade',-.0015,[(Rx(.455),.913),(Rx(.592),.890),(Rx(.592),.930),(Rx(.445),.938)]),
 ('chrome','#7d1017',-.0015,[(Rx(.735),.850),(S(-1.845),.832),(S(-1.79),.842),(S(-1.725),.888),(S(-1.690),.925),(Rx(.735),.925)]),
 ('tail','#ffffff',0,[(Rx(.418),.968),(Rx(.425),.950),(Rx(.70),.945),(S(-1.63),.943),(S(-1.70),.875),(S(-1.785),.818),(S(-1.86),.808),(Rx(.70),.843),(Rx(.655),.862),(Rx(.655),.848),(Rx(.70),.826),(S(-1.86),.787),(S(-1.768),.798),(S(-1.675),.866),(S(-1.585),.948),(S(-1.568),.968),(S(-1.75),.973),(Rx(.70),.975)]),
 ('tail','#ffffff',-.0025,[(Rx(.750),.862),(S(-1.845),.846),(S(-1.80),.853),(S(-1.742),.895),(S(-1.722),.913),(Rx(.750),.913)])]
ROWR = [.19,.24,.285,.34,.40,.45,.50,.54,.575,.588,.602,.622,.65,.676,.692,.74,.79,.84,.88,.906,.916,.94,.965]
ROWF = [.19,.222,.268,.285,.33,.38,.43,.48,.53,.58,.62,.640,.655,.69]
def build_wall():
    polys, lines = [], []
    regs = [(n, c, d, wpoly(p, .05 if LOD else .025)) for n, c, d, p in REG]
    A = [archpoly(FA), archpoly(RA)]; g = GAP
    top = [(s, WY) for s in SROW]; outer = [(s, 0.) for s in SROW[::-1]][::-1]
    out = [(s, 0.) for s in SROW] + [(SL, float(vy(SL, y))*WY) for y in ROWR]+[(SL, WY)] + top[::-1][1:] + [(0., float(vy(0., y))*WY) for y in ROWF[::-1]]
    cr = [(s, float(vy(s, yc(plan(s)[1])))*WY) for s in np.arange(S(1.48), S(-1.53), .10 if LOD else GAP)]
    lines = [cr, [(s, VR*WY) for s in SROW]] + ([] if LOD else [[(s, (VR+(1-VR)*k)*WY) for s in SROW] for k in (.33, .66)])
    sk = [(s, float(vy(s, .250))*WY) for s in np.arange(float(sF(FA-ARCH))+.02, float(sF(RA+ARCH))-.02, .05)]; lines.append(sk)
    if not LOD: lines += [[(q, float(vy(q, y))*WY) for q in np.r_[np.arange(S(-1.80), SL-.02, GAP), SL]] for y in (.575,.588,.602,.622)]   # tampon ile bagaj kapağı arasındaki basamak
    for a, b, c, d in ((PLX, PLY0, PLY1, 0), (PLX-.016, PLY0+.016, PLY1-.010, 0)):
        lines.append([(q, float(vy(q, y))*WY) for q, y in dens([(SL, b), (Rx(a), b), (Rx(a), c), (SL, c)], .03, False)])
    if not LOD:                                     # kıvrım boyunca düzgün şerit ağı; bu bantlarda serbest nokta yok
        qs = np.arange(S(1.48), S(-1.53), GAP)
        lines += [[(q, float(vy(q, yc(plan(q)[1])+o))*WY) for q in qs] for o in (-.115,-.088,-.066,-.044,-.022,.022,.048,.080,.115)]
        ql = np.arange(S(.80), S(-1.02), GAP); lines += [[(q, float(vy(q, yl(plan(q)[1])+o))*WY) for q in ql] for o in (-.05,-.028,-.012,0,.014,.030,.055,.085,.12)]
    grid = [(s, v) for v in np.arange(g, VR*WY-g*.4, g) for s in np.arange(g*.5, SL, g)]
    if not LOD:
        def free(p):
            F = plan(p[0])[1]; d = p[1]-float(vy(p[0], yc(F)))*WY; e = p[1]-float(vy(p[0], yl(F)))*WY; k = WY*VR/(wall_top(p[0])-Y0)
            return not (S(1.50) < p[0] < S(-1.55) and -.135*k < d < .135*k) and not (S(.82) < p[0] < S(-1.04) and -.07*k < e < .14*k)
        grid = [p for p in grid if free(p)]
    P2, T = tri(out, grid, [r[3] for r in regs] + [[(p[0], max(p[1], 0)) for p in a] for a in A], lines)
    T = T[:, ::-1]; P = wall(P2[:, 0], P2[:, 1]/WY); C = P2[T].mean(1); lab = np.zeros(len(T), int)
    for k, r in enumerate(regs):
        for i, c in enumerate(C):
            if inside(c, r[3]): lab[i] = k+1
    sk0, sk1 = S(FA), S(RA)
    for i, c in enumerate(C):
        if any(inside(c, a) for a in A): lab[i] = -1
        elif lab[i] == 0 and (sk0 < c[0] < sk1) and c[1] < float(vy(c[0], .250))*WY: lab[i] = -2
    put('paint', P, T[lab == 0], uv=uvw(P2)); put('matte', P, T[lab == -2], '#1b1c1f')
    for k, (n, c, d, _) in enumerate(regs):
        t = T[lab == k+1]
        if len(t) == 0: continue
        if d > .003 and not LOD: recess(n, P, t, d, c, '#0b0c0e' if n == 'matte' else c, 'matte' if n == 'head' else n)
        elif d < 0:
            N = vnorm(P, t); put(n, P+N*(-d), t, c)
        else: put(n, P, t, c)
    # davlumbaz: dudak içeri döner, arkası koyu kuyu
    for A0 in (FA, RA):
        ar = [(s, v) for s, v in arch(A0) if v > 0]; e = wall(np.array([a[0] for a in ar]), np.array([a[1] for a in ar])/WY); n = len(e)
        i1 = e.copy(); i1[:, 0] -= .03; i2 = i1.copy(); i2[:, 0] = .50; q = [(a, a+n, a+1) for a in range(n-1)] + [(a+1, a+n, a+n+1) for a in range(n-1)]
        put('matte', np.vstack([e, i1]), q, '#101113', flip=True); put('matte', np.vstack([i1, i2]), q, '#0b0b0c'); put('matte', np.vstack([i1, i2]), q, '#0b0b0c', flip=True)
        c0 = np.array([[.50, A0, .20]]); fan = [(a, n, a+1) for a in range(n-1)]; put('matte', np.vstack([i2, c0]), fan, '#0b0b0c'); put('matte', np.vstack([i2, c0]), fan, '#0b0b0c', flip=True)
SROW = None

# ---- üst yüzey: kaput, bagaj, omuz ----
def build_cap():
    o = wall(SROW, np.ones(len(SROW))); h = gh(GROW, np.zeros(len(GROW)))
    out = [tuple(p[:2]) for p in o]; hole = [tuple(p[:2]) for p in h]
    outer = out + hole[::-1]                        # önden arkaya dış, arkadan öne iç
    cen = lambda a, b: [(0., f) for f in np.linspace(a, b, max(3, int(abs(a-b)/GAP)))[1:-1]]
    outer = out + cen(out[-1][1], hole[-1][1]) + hole[::-1] + cen(hole[0][1], out[0][1])
    P2,T = tri(outer, [(x,F) for F in np.arange(-2.0,2.0,GAP) for x in np.arange(GAP*.7,.84,GAP)])
    P = np.c_[P2,deck(P2[:,0],P2[:,1])]
    put('paint',P,T,uv=uvc(P))
def build_gh():
    def shape(poly): return dens([(s,v*GY) for s,v in poly], .135 if LOD else .046)
    def back(poly): return shape([(GL-s,v) for s,v in poly])
    g = lambda *L: [ginv(F, y) for F, y in L]
    dn = lambda L: dens(L, .135 if LOD else .046)
    q = lambda s, v: (s, v*GY)
    a0 = g((.79,.985))[0]; c0 = g((-1.42,1.03))[0]
    side = [(a0[0], .012*GY)] + [q(x, .012) for x in np.linspace(a0[0], GL, 5)[1:]] + [q(GL,.915), q(GL-.50,.915)] + g((-1.42,1.312),(-1.0,1.335),(-.35,1.345),(.12,1.322),(.33,1.232))
    regs = [
      ('matte',black,shape([(0,.01),(.742,.01),(.72,.90),(.6,.945),(0,.945)])),
      ('glass','#253443',shape([(0,.085),(.70,.085),(.672,.80),(.56,.845),(0,.845)])),
      ('matte',black,dn(side)),
      ('glass','#162432',dn(g((.665,1.012),(.27,1.225),(.115,1.300),(-.05,1.318),(-.335,1.322),(-.335,1.015)))),
      ('glass','#192534',dn(g((-.445,1.017),(-.445,1.322),(-.92,1.312),(-1.10,1.285),(-1.235,1.19),(-1.30,1.045)))),
      ('glass','#07080a',dn(g((-1.345,1.047),(-1.275,1.205),(-1.135,1.300),(-1.36,1.293))+[q(GL-.672,.84),q(GL-.735,.06)])),
      ('glass','#192330',back([(0,.075),(.655,.075),(.60,.80),(.55,.845),(0,.845)]))]
    out = [(s, 0.) for s in GROW]+[(GL, GY*k) for k in np.linspace(0, 1, 12)[1:-1]]+[(s, GY) for s in GROW[::-1]]+[(0., GY*k) for k in np.linspace(1, 0, 12)[1:-1]]
    ln = [[(s, VG*GY) for s in GROW]] + ([] if LOD else [[(s, (VG+(1-VG)*k)*GY) for s in GROW] for k in (.33, .66)])
    P2, T = tri(out, [(s, v) for v in np.arange(GAP, VG*GY-GAP*.4, GAP) for s in np.arange(GAP*.5, GL, GAP)], [r[2] for r in regs], ln)
    T = T[:, ::-1]; P = gh(P2[:, 0], P2[:, 1]/GY); C = P2[T].mean(1); lab = np.zeros(len(T), int)
    for k, r in enumerate(regs):
        for i, c in enumerate(C):
            if inside(c, r[2]): lab[i] = k+1
    put('apil', P, T[lab == 0], uv=uvg(P2))
    for k, (n, c, _) in enumerate(regs):
        t = T[lab == k+1]
        if len(t): put(n, P, t, c)
    # tavan
    o = gh(GROW, np.ones(len(GROW))); ou = [tuple(p[:2]) for p in o]; ou += [(0., f) for f in np.linspace(ou[-1][1], ou[0][1], max(3, int(1.7/GAP)))[1:-1]]
    P2, T = tri(ou, [(x, F) for F in np.arange(-1.7, .3, GAP) for x in np.arange(GAP*.7, .6, GAP)]); P = np.c_[P2, roofY(P2[:, 0], P2[:, 1])]
    if np.cross(P[T[0][1]]-P[T[0][0]], P[T[0][2]]-P[T[0][0]])[2] < 0: T = T[:, ::-1]
    put('apil', P, T, uv=uvr(P))

# ---- küçük parçalar ----
def bm_put(name, bm, col, mirror=True, uv0=True):
    bmesh.ops.triangulate(bm, faces=bm.faces); bm.verts.ensure_lookup_table(); bm.verts.index_update()
    put(name, np.array([v.co[:] for v in bm.verts]), [[v.index for v in f.verts] for f in bm.faces], col, np.tile([[2041/TW, 1019/TH] if name in ('paint', 'apil') else [.002, .002]], (len(bm.verts), 1)), mirror); bm.free()
def rbox(name, c, size, col, bev=.004, seg=2, mirror=True, taper=None, rz=0, rx=0):
    from mathutils import Matrix
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        v.co = Vector((v.co.x*size[0], v.co.y*size[1], v.co.z*size[2]))
        if taper: taper(v.co)
    if bev and not LOD: bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bev, segments=seg, affect='EDGES', profile=.5)
    M = Matrix.Translation(c) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(rx, 4, 'X'); bm.transform(M); bm_put(name, bm, col, mirror)
def cylF(name, c, r, l, col, n=20, mirror=True):    # F boyunca silindir
    from mathutils import Matrix
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=8 if LOD else n, radius1=r, radius2=r, depth=l, matrix=Matrix.Translation(c) @ Matrix.Rotation(math.pi/2, 4, 'X')); bm_put(name, bm, col, mirror)
def surfF(x, y, front=True):                         # ön/arka yüzeyin F değeri
    s = np.linspace(0, 1.3, 400) if front else np.linspace(SL-1.3, SL, 400); P = wall(s, np.clip(vy(s, y), 0, VR)); o = np.argsort(P[:, 0]); return float(np.interp(x, P[o, 0], P[o, 1]))
def surfX(F, y): s = float(sF(F)); return float(wall(s, vy(s, y))[0])
def band(name, a, b, y0, y1, off, col, n=8, mirror=True, sx=1):
    """gövde yüzeyini izleyen ince şerit; off dışarı doğru metre"""
    n = max(2, n//3) if LOD else n; s = np.linspace(a, b, n+1); y0, y1 = (np.broadcast_to(np.interp(s, [a, b], np.broadcast_to(y, 2)), n+1) for y in (y0, y1))
    P = np.vstack([wall(s, vy(s, y0)), wall(s, vy(s, y1))]); nx, nf = pnorm(s); P[:, 0] += np.r_[nx, nx]*off; P[:, 1] += np.r_[nf, nf]*off
    T = np.array([t for i in range(n) for t in ((i, i+1, i+n+1), (i+1, i+n+2, i+n+1))]); c = np.cross(P[T[0, 1]]-P[T[0, 0]], P[T[0, 2]]-P[T[0, 0]])
    if c[0]*nx[0]+c[1]*nf[0] < 0: T = T[:, ::-1]
    put(name, P*[sx, 1, 1], T if sx > 0 else T[:, ::-1], col, mirror=mirror)
def lens(name, s0, y, rad, l, off, col, n=24):       # gövde yüzeyine oturan, hafif öne bakan disk
    from mathutils import Matrix
    q = Vector(wall(s0, vy(s0, y))); nx, nf = pnorm(s0); d = Vector((float(nx), float(nf), .06)).normalized(); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=8 if LOD else n, radius1=rad, radius2=rad, depth=l, matrix=Matrix.Translation(q+d*off) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()); bm_put(name, bm, col)
def spoiler():                                      # tavanı arka camın üstüne uzatan rüzgârlık, kendi doku köşesiyle
    X = np.linspace(0, .572, 5 if LOD else 13); K = 0 if LOD else 1; P = []; U = []
    for x in X:
        e = 1-(x/.572)**5*.62; r = float(roofY(x, -1.47)); end = -1.60-.125*e
        pr = [(-1.46, float(roofY(x, -1.46))-.0015), (-1.475, float(roofY(x, -1.475))+.0025), (-1.56, r-.007), (end+.02, r-.022), (end, r-.031), (end-.004, r-.058), (end+.03, r-.074), (-1.585, r-.085)]
        L = 0
        for i, (F, y) in enumerate(pr):
            if i: L += math.dist(pr[i], pr[i-1])
            P.append((x, F, y)); U.append(((1440+x*300)/TW, (930+L*200)/TH))
    m = 8; T = [t for i in range(len(X)-1) for j in range(m-1) for t in ((i*m+j, i*m+j+1, i*m+m+j), (i*m+j+1, i*m+m+j+1, i*m+m+j))]
    P = np.array(P); T = np.array(T); c = np.cross(P[T[0, 1]]-P[T[0, 0]], P[T[0, 2]]-P[T[0, 0]])
    if c[2] < 0: T = T[:, ::-1]
    put('apil', P, T, uv=np.array(U)); b = (len(X)-1)*m; put('apil', P[b:], [(0, i, i+1) for i in range(1, m-1)], uv=np.array(U)[b:])
    put('apil', P[b:], [(0, i+1, i) for i in range(1, m-1)], uv=np.array(U)[b:])
def build_bits():
    from mathutils import Matrix
    # aynalar: siyah kabuk, gövde kolu, cam ve sinyal şeridi
    def shell(v):
        if v.y > 0: v.x *= .74; v.z *= .70
        if v.x > 0: v.z *= .86
    rbox('matte', (.944,.777,1.080), (.196,.112,.122), '#17181b', .030, 3, taper=shell)
    rbox('chrome', (.948,.7195,1.081), (.156,.006,.088), '#92a1b3', .002, 1)
    rbox('matte', (.815,.775,1.026), (.19,.070,.040), black, .014)
    rbox('chrome', (.985,.8335,1.078), (.075,.008,.008), '#d98a22', .002, 1)
    rbox('matte', (0,-.08,.165), (1.46,1.95,.04), black, 0, mirror=False)
    spoiler(); rbox('tail', (0,-1.7265,1.349), (.30,.010,.015), '#ffffff', .003, mirror=False)
    # sis farı, egzoz, tavan anteni
    lens('chrome', .815, .392, .046, .012, -.010, '#9a9fa6'); lens('head', .815, .392, .037, .012, -.006, '#ffffff')
    cylF('chrome', (.42,-1.965,.235), .034, .11, '#8d9096', 20, False); cylF('matte', (.42,-2.0215,.235), .028, .003, '#060607', 20, False)
    # amblemler
    f = surfF(0, .69); cylF('chrome', (0,f+.004,.692), .050, .016, '#c9ced4', 32, False); cylF('matte', (0,f+.0065,.692), .042, .016, '#1b2a5e', 32, False)
    if LOD: return
    for x in (-.0135,.0135): rbox('chrome', (x,f+.0165,.692), (.0085,.005,.046), '#eef0f2', 0, mirror=False, taper=lambda v: setattr(v, 'x', v.x+.12*v.z))
    rbox('chrome', (0,f+.0165,.692), (.030,.005,.009), '#eef0f2', 0, mirror=False)
    r = surfF(0, .950, False); cylF('chrome', (0,r-.003,.950), .031, .010, '#c9ced4', 28, False); cylF('matte', (0,r-.0045,.950), .026, .010, '#2a2d33', 28, False)
    for x in (-.0085,.0085): rbox('chrome', (x,r-.0105,.950), (.0055,.004,.029), '#eef0f2', 0, mirror=False)
    rbox('chrome', (0,r-.0105,.950), (.019,.004,.006), '#eef0f2', 0, mirror=False)
    # ızgara çıtaları, plaka taşıyıcı
    for i in range(7):
        y = .315+.045*i; hx = float(np.interp(y, [.285,.455,.640], [.480,.553,.357]))
        band('matte', 0, hx, y-.007, y+.007, -.012, '#2b2d32', 6)
    rbox('matte', (0,2.003,.45), (.56,.022,.125), black, .006, mirror=False)
    # farın içi: iki mercek
    for s0, y in ((.60,.707),(.775,.732)):
        lens('chrome', s0, y, .0265, .010, .000, '#a9b0b8'); lens('head', s0, y, .0205, .010, .002, '#ffffff')
    # bagaj açma kolu ve kapağın stopu böldüğü çizgi
    band('matte', Rx(.17), SL, .905, .918, .010, black, 4)
    band('matte', Rx(.602), Rx(.596), (.872,.872), (.985,.985), .0025, '#070405', 1)
    # kapı kolları: gövde renginde, altında koyu yuva
    for F in (-.235, -1.075):
        y = float(yc(F))+.004; s0 = S(F); band('matte', s0-.095, s0+.085, y-.030, y+.020, .0015, '#6f7174', 6)
        q = wall(s0, vy(s0, y)); rbox('paint', (float(q[0])+.012, F, y+.002), (.022,.178,.026), '#ffffff', .009, 3)
    # yakıt kapağı (yalnız sağda): ince derz halkası
    a = np.linspace(0, math.tau, 33); c, cy = S(-1.40), .80; ps = np.array([(c+r*math.cos(t), cy+r*math.sin(t)) for r in (.072,.0765) for t in a]); P = wall(ps[:, 0], vy(ps[:, 0], ps[:, 1])); P[:, 0] += .0015
    put('matte', P, [t for i in range(32) for t in ((i, i+33, i+1), (i+1, i+33, i+34))], '#4a4c50', mirror=False); put('matte', P, [t for i in range(32) for t in ((i, i+1, i+33), (i+1, i+34, i+33))], '#4a4c50', mirror=False)
    # tavan anteni ve arka silecek
    def fin(v):
        if v.z > 0: v.x *= .25; v.y = v.y*.35-.05
    rbox('matte', (0,-1.33,1.424), (.045,.17,.062), '#1b1c1f', .004, mirror=False, taper=fin)
    rbox('matte', (0,-1.868,1.072), (.06,.05,.05), black, .010, mirror=False)
    rbox('matte', (.19,-1.862,1.092), (.38,.016,.016), black, .004, mirror=False)
    # sinyaller: oyunda yanıp sönen parçalar (L sol, R sağ)
def build_ind():
    for nm, sg in (('L',-1),('R',1)):
        band(nm, .93, 1.13, (.762,.808), (.779,.821), .008, '#ffffff', 5, False, sg)
        band(nm, Rx(.70), Rx(.615), (.888,.888), (.930,.930), .006, '#ffffff', 3, False, sg)

# ---- teker: x ekseni, dış yüz +x ----
def lathe(prof, n, col, name):
    P, T = [], []; m = len(prof)
    for i in range(n):
        a = i/n*math.tau; P += [(x, r*math.cos(a), r*math.sin(a)) for x, r in prof]
        for j in range(m-1): p, q = i*m+j, ((i+1) % n)*m+j; T += [(p, q, p+1), (q, q+1, p+1)]
    put(name, P, T, col, mirror=False)
def build_wheel():
    n=16 if LOD else 48; w=.0975
    lathe([(-w,.214),(-w,.28),(-.073,.31),(.073,.31),(w,.28),(w,.214)] if LOD else [(-w,.214),(-w-.004,.25),(-w+.004,.285),(-.080,.304),(-.064,.31),(.064,.31),(.080,.304),(w-.004,.285),(w+.004,.25),(w,.214)],n,'#19191c','tyre')
    silver='#c9ced4'; mid='#8b9097'; dk='#17181a'
    lathe([(w-.030,.203),(w-.010,.206),(w-.001,.212),(w+.001,.218),(w-.006,.219)], n, silver, 'rim')
    lathe([(-w+.02,.215),(-w+.03,.215),(-.02,.200),(w-.030,.203)], n, dk, 'rim')
    if LOD: lathe([(.02,.0),(.05,.05),(.066,.205)], n, '#6d7177', 'rim'); return
    for k in range(5):                               # beş çift kol
        for sg in (-1, 1):
            a0 = k/5*math.tau+sg*.23; a1 = k/5*math.tau+sg*.175; q = []
            for t in np.linspace(0, 1, 7):
                r = .046+t*.161; a = a0+(a1-a0)*t; hw = .0150+.0035*t; x = .056+.026*t**1.5; d = np.array([math.cos(a), math.sin(a)]); m = np.array([-d[1], d[0]])
                for off, dx in ((-1,-.034),(-1,-.004),(-.66,.003),(.66,.003),(1,-.004),(1,-.034)): p = d*r+m*hw*off; q.append((x+dx, p[0], p[1]))
            P = np.array(q)
            for js, col in (((0,4), mid), ((1,2,3), silver)):
                T = np.array([t for i in range(6) for j in js for t in ((i*6+j, i*6+j+1, i*6+j+6), (i*6+j+1, i*6+j+7, i*6+j+6))])
                if np.cross(np.array(P[7])-P[1], np.array(P[2])-P[1])[0] > 0: T = T[:, ::-1]
                put('rim', P, T, col, mirror=False)
    lathe([(.020,.070),(.052,.066),(.060,.050),(.062,.034),(.063,.030)], 40, silver, 'rim'); lathe([(.063,.030),(.067,.027),(.068,0)], 28, '#1b2a5e', 'rim')
    from mathutils import Matrix
    for k in range(5):
        a = (k+.5)/5*math.tau; bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=.0085, radius2=.0075, depth=.014, matrix=Matrix.Translation((.058, .050*math.cos(a), .050*math.sin(a))) @ Matrix.Rotation(math.pi/2, 4, 'Y')); bm_put('rim', bm, '#3a3d42', False)

# ---- kapı, kaput, bagaj aralıkları: doku çizgisi ----
def grooves():
    def rnd(p):                                       # köşeleri yumuşat (Chaikin)
        for _ in range(3): p = [p[0]]+[q for a, b in zip(p, p[1:]) for q in ((a[0]*.75+b[0]*.25, a[1]*.75+b[1]*.25), (a[0]*.25+b[0]*.75, a[1]*.25+b[1]*.75))]+[p[-1]]
        return p
    W = lambda pts, w=2.6, d=1: GROOVE.append((np.array([(14+s*PXM, 12+vv*PXM) for s, vv in [(s, float(np.clip(vy(s, y), 0, VR))*WY) for s, y in dens(rnd(pts), .02, False)]]), w, d))
    W([(S(.79),.965),(S(.80),.70),(S(.785),.36),(S(.74),.268),(S(.62),.262),(S(-.385),.262)])
    W([(S(-.39),.985),(S(-.385),.262)])
    W([(S(-.385),.262),(S(-.84),.262),(S(-.945),.33),(S(-1.015),.55),(S(-1.17),.715),(S(-1.28),.84),(S(-1.31),1.0)])
    W([(S(1.60),.735),(S(1.565),.62),(S(1.50),.505)])
    W([(S(-1.80),.78),(S(-1.79),.64),(S(-1.70),.585),(S(-1.65),.545)])
    W([(Rx(.60),.87),(Rx(.602),.62),(Rx(.55),.590),(SL,.590)])
    W([(0,.724),(.36,.720)])
    C = lambda pts, w=2.6, d=1: GROOVE.append((np.array([(14+(2.34-F)*PXM, 365+x*PXM) for x, F in dens(rnd(pts), .02, False)]), w, d))
    C([(.742,.86),(.752,1.35),(.735,1.62),(.70,1.80)])
def height():
    H = np.zeros((TH, TW), np.float32); yy, xx = np.mgrid[0:TH, 0:TW]
    for L, w, d in GROOVE:
        for a, b in zip(L, L[1:]):
            m = int(w*2+3); x0, x1 = int(max(min(a[0], b[0])-m, 0)), int(min(max(a[0], b[0])+m, TW-1)); y0, y1 = int(max(min(a[1], b[1])-m, 0)), int(min(max(a[1], b[1])+m, TH-1))
            X, Y = xx[y0:y1+1, x0:x1+1]+.5, yy[y0:y1+1, x0:x1+1]+.5; e = b-a; t = np.clip(((X-a[0])*e[0]+(Y-a[1])*e[1])/(e@e+1e-9), 0, 1); D = np.hypot(X-a[0]-t*e[0], Y-a[1]-t*e[1])
            H[y0:y1+1, x0:x1+1] = np.maximum(H[y0:y1+1, x0:x1+1], d*np.exp(-(D/(w*.55))**2))
    return H

# ---------------- kur ----------------
def rows():
    global SROW, GROW
    SROW = np.linspace(0, SL, int(SL/GAP)+1); GROW = np.linspace(0, GL, int(GL/GAP)+1)
def make(lod):
    global LOD, GAP
    LOD = lod; GAP = .199 if lod else (.060 if FAST else .048); PARTS.clear(); rows(); build_wall(); build_cap(); build_gh(); build_bits(); build_ind(); build_wheel(); out = {}
    for name, L in PARTS.items():
        P = np.vstack([p for p, *_ in L]); b = np.cumsum([0]+[len(p) for p, *_ in L]); T = np.vstack([t+b[i] for i, (_, t, _, _) in enumerate(L)]); U = np.vstack([u for *_, u, _ in L]); K = np.vstack([np.tile(c, (len(p), 1)) for p, _, _, c in L])
        nm = name+('_lod' if lod else ''); me = bpy.data.meshes.new(nm); me.from_pydata(P.tolist(), [], T.tolist()); uv = me.uv_layers.new(name='UVMap'); ca = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
        li = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', li); uv.data.foreach_set('uv', U[li].ravel()); ca.data.foreach_set('color', np.c_[K, np.ones(len(K))].astype(np.float32).ravel())
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-4); bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-5); bm.to_mesh(me); bm.free()
        ob = bpy.data.objects.new(nm, me); bpy.context.collection.objects.link(ob); me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(34)); out[name] = ob
    n = {k: len(o.data.polygons) for k, o in out.items()}; print('LOD' if lod else 'ANA', n, 'dosyadaki', sum(n.values()), 'ekrandaki', sum(n.values())+3*(n['rim']+n['tyre'])); return out
bpy.ops.wm.read_factory_settings(use_empty=True)
main = make(False)
far = make(True)
bpy.context.scene['not'] = 'i20.py ile üretildi'
MODEL = 'i20'
exec(open(os.path.join(HERE,'fc5_out.py'),encoding='utf8').read())
