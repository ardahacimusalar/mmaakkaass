# Peugeot 106 | blender -b --factory-startup -P models/p106.py
# PDEF: 3.69 x 1.68 m, üç kapılı gövde. FC5'in yüzey üçgenleme ve pişirme yöntemini kullanır.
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
FA, RA, WR, TX = 1.145, -1.24, .30, .70
ARCH, Y0 = .339, .125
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
PLAN = np.array([(0,1.845),(.35,1.836),(.56,1.81),(.70,1.762),(.778,1.672),(.81,1.53),(.819,1.18),(.815,.65),(.816,0),(.817,-.7),(.82,-1.25),(.814,-1.55),(.792,-1.70),(.73,-1.795),(.58,-1.828),(.32,-1.84),(0,-1.845)])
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
ysh = curve([(1.85,.815),(1.71,.84),(1.25,.907),(.8,.951),(0,.963),(-1.55,.989),(-1.85,.987)])
def deck(x,F):
    return ysh(F)+.026*(1-(x/.83)**2)+.009*np.exp(-((x-.47+.22*(F-1.05))/.046)**2)*sst(.86,1.12,F)
yc = curve([(-2,.854),(0,.831),(2,.79)])
iF = curve([(.12,.068),(.21,.023),(.37,.007),(.5,0),(.58,.005),(.62,.035),(.74,.053),(.82,.075)])
iR = curve([(.12,.09),(.28,.022),(.45,0),(.55,.007),(.62,.043),(.76,.046),(.94,.078),(1,.096)])
def iS(y,F):
    return .012*np.exp(-((y-.5)/.14)**2)+.035*sst(.8,1,y)+.034*(1-sst(.13,.34,y))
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
    return q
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
FM = -.435
def ring(w, Ff, Fr, n, s):                          # s: 0 ön orta .. 1 arka orta
    th = np.asarray(s)*math.pi; c, sn = np.cos(th), np.sin(th)
    x = w*np.abs(sn)**(2/n); F = FM + np.where(c > 0, Ff-FM, FM-Fr)*np.sign(c)*np.abs(c)**(2/n); return x, F
roofY = lambda x,F: 1.365-.083*x*x-.037*(F+.52)**2
# eşit aralık için taban halkasını yay uzunluğuna göre numarala
_th = np.r_[0, np.geomspace(1e-7, .5, 1500)]; _th = np.r_[_th, 1-_th[::-1][1:]]
_rx, _rF = ring(.752, .80, -1.66, 6.5, _th); _rs = np.r_[0, np.cumsum(np.hypot(np.diff(_rx), np.diff(_rF)))]; GL = _rs[-1]
VG = .93
def gh(s, v):
    s, v = np.asarray(s, float), np.asarray(v, float); t = np.interp(s, _rs, _th)
    bx, bF = np.interp(s, _rs, _rx), np.interp(s, _rs, _rF); tx, tF = ring(.65, .245, -1.39, 6.2, t)
    w = np.clip(v/VG, 0, 1); ph = np.clip((v-VG)/(1-VG), 0, 1)*math.radians(70); r = .05
    yb = deck(bx, bF); yt = roofY(tx*.94, FM+(tF-FM)*.95) - r*.93; bul = 4*w*(1-w)
    x, F = bx+(tx-bx)*w, bF+(tF-bF)*w; l = np.hypot(tx/.585, (tF-FM)/.7)+1e-6; nx, nf = tx/.585/l, (tF-FM)/.7/l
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
black = '#151619'
REG = [
 ('matte',black,.027,[(0,.262),(.44,.262),(.49,.408),(0,.408)]),
 ('matte',black,.016,rect(0,.358,.665,.755)),
 ('matte','#24252a',0,rect(0,.895,.537,.591)),
 ('matte',black,.012,[(.362,.649),(.73,.64),(.875,.686),(.887,.79),(.376,.774)]),
 ('chrome','#555b62',.006,[(.38,.659),(.702,.659),(.728,.766),(.39,.756)]),
 ('chrome','#d7d4bf',0,[(.733,.659),(.861,.695),(.87,.779),(.746,.768)]),
 ('matte',black,.018,rect(.53,.72,.264,.407)),
 ('matte',black,.002,rect(float(sF(.771)),float(sF(-.851)),.465,.531)),
 ('matte','#232328',0,rect(SL-.945,SL,.398,.49)),
 ('matte',black,.015,rect(SL-.319,SL,.61,.793)),
 ('matte','#31090e',0,rect(SL-.826,SL-.512,.601,.948)),
 ('tail','#ffffff',0,[(SL-.81,.815),(SL-.535,.815),(SL-.535,.932),(SL-.78,.932)]),
 ('chrome','#dedde2',0,rect(SL-.802,SL-.535,.748,.801)),
 ('chrome','#db6e16',0,rect(SL-.802,SL-.535,.688,.736)),
 ('chrome','#ad1118',0,rect(SL-.796,SL-.535,.619,.677))]
def build_wall():
    polys, lines = [], []
    regs = [(n, c, d, wpoly(p, .05 if LOD else .025)) for n, c, d, p in REG]
    A = [archpoly(FA), archpoly(RA)]; g = GAP
    top = [(s, WY) for s in SROW]; outer = [(s, 0.) for s in SROW[::-1]][::-1]
    out = [(s, 0.) for s in SROW] + [(SL, WY*k) for k in np.linspace(0, 1, 14)[1:-1]] + top[::-1] + [(0., WY*k) for k in np.linspace(1, 0, 14)[1:-1]]
    cr = [(s, float(vy(s, yc(plan(s)[1])))*WY) for s in np.arange(float(sF(1.72)), float(sF(-1.69)), .10 if LOD else .05)]
    lines = [cr, [(s, VR*WY) for s in SROW]] + ([] if LOD else [[(s, (VR+(1-VR)*k)*WY) for s in SROW] for k in (.33, .66)])
    sk = [(s, float(vy(s, .235))*WY) for s in np.arange(float(sF(FA-ARCH))+.02, float(sF(RA+ARCH))-.02, .05)]; lines.append(sk); lines.append([(s, float(vy(s, .205))*WY) for s in np.arange(0, .951, .05)])
    lines = [[p for p in l if True] for l in lines]
    grid = [(s, v) for v in np.arange(g, VR*WY-g*.4, g) for s in np.arange(g*.5, SL, g)]
    P2, T = tri(out, grid, [r[3] for r in regs] + [[(p[0], max(p[1], 0)) for p in a] for a in A], lines)
    T = T[:, ::-1]; P = wall(P2[:, 0], P2[:, 1]/WY); C = P2[T].mean(1); lab = np.zeros(len(T), int)
    for k, r in enumerate(regs):
        for i, c in enumerate(C):
            if inside(c, r[3]): lab[i] = k+1
    sk0, sk1 = float(sF(FA-ARCH)), float(sF(RA+ARCH))
    for i, c in enumerate(C):
        if any(inside(c, a) for a in A): lab[i] = -1
        elif lab[i] == 0 and (sk0 < c[0] < sk1) and c[1] < float(vy(c[0], .235))*WY: lab[i] = -2
        elif lab[i] == 0 and c[0] < .95 and c[1] < float(vy(c[0], .205))*WY: lab[i] = -2
    put('paint', P, T[lab == 0], uv=uvw(P2)); put('matte', P, T[lab == -2], '#111214')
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
        i1 = e.copy(); i1[:, 0] -= .03; i2 = i1.copy(); i2[:, 0] = .47; q = [(a, a+n, a+1) for a in range(n-1)] + [(a+1, a+n, a+n+1) for a in range(n-1)]
        put('matte', np.vstack([e, i1]), q, '#101113', flip=True); put('matte', np.vstack([i1, i2]), q, '#0b0b0c'); put('matte', np.vstack([i1, i2]), q, '#0b0b0c', flip=True)
        c0 = np.array([[.47, A0, .20]]); fan = [(a, n, a+1) for a in range(n-1)]; put('matte', np.vstack([i2, c0]), fan, '#0b0b0c'); put('matte', np.vstack([i2, c0]), fan, '#0b0b0c', flip=True)
SROW = None

# ---- üst yüzey: kaput, bagaj, omuz ----
def build_cap():
    o = wall(SROW, np.ones(len(SROW))); h = gh(GROW, np.zeros(len(GROW)))
    out = [tuple(p[:2]) for p in o]; hole = [tuple(p[:2]) for p in h]
    outer = out + hole[::-1]                        # önden arkaya dış, arkadan öne iç
    cen = lambda a, b: [(0., f) for f in np.linspace(a, b, max(3, int(abs(a-b)/GAP)))[1:-1]]
    outer = out + cen(out[-1][1], hole[-1][1]) + hole[::-1] + cen(hole[0][1], out[0][1])
    P2,T = tri(outer, [(x,F) for F in np.arange(-1.84,1.85,GAP) for x in np.arange(GAP*.7,.83,GAP)])
    P = np.c_[P2,deck(P2[:,0],P2[:,1])]
    put('paint',P,T,uv=uvc(P))
def build_gh():
    def shape(poly): return dens([(s,v*GY) for s,v in poly], .135 if LOD else .046)
    def back(poly): return shape([(GL-s,v) for s,v in poly])
    regs = [
      ('matte',black,shape([(0,.01),(.728,.01),(.722,.89),(.6,.943),(0,.943)])),
      ('glass','#253443',shape([(0,.07),(.69,.07),(.681,.73),(.56,.767),(0,.767)])),
      ('matte',black,back([(0,.02),(.705,.02),(.7,.89),(.6,.94),(0,.94)])),
      ('glass','#192330',back([(0,.062),(.654,.062),(.65,.85),(.6,.89),(0,.89)])),
      ('matte',black,shape([(.823,.026),(GL-.805,.026),(GL-.865,.808),(GL-.95,.885),(.974,.885),(.863,.792)])),
      ('glass','#162432',shape([(.96,.067),(2.035,.067),(2.035,.838),(1.01,.838),(.912,.734)])),
      ('glass','#192534',shape([(2.139,.067),(GL-.88,.067),(GL-.924,.755),(GL-1,.836),(2.139,.838)]))]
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
    o = gh(GROW, np.ones(len(GROW))); ou = [tuple(p[:2]) for p in o]; ou += [(0., f) for f in np.linspace(ou[-1][1], ou[0][1], max(3, int(1.2/GAP)))[1:-1]]
    P2, T = tri(ou, [(x, F) for F in np.arange(-1.39, .3, GAP) for x in np.arange(GAP*.7, .6, GAP)]); P = np.c_[P2, roofY(P2[:, 0], P2[:, 1])]
    if np.cross(P[T[0][1]]-P[T[0][0]], P[T[0][2]]-P[T[0][0]])[2] < 0: T = T[:, ::-1]
    put('apil', P, T, uv=uvr(P))

# ---- küçük parçalar ----
def bm_put(name, bm, col, mirror=True, uv0=True):
    bmesh.ops.triangulate(bm, faces=bm.faces); bm.verts.ensure_lookup_table(); bm.verts.index_update()
    put(name, np.array([v.co[:] for v in bm.verts]), [[v.index for v in f.verts] for f in bm.faces], col, np.tile([[.002, .002]], (len(bm.verts), 1)), mirror); bm.free()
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
def build_bits():
    rbox('matte',(.935,.612,1.06),(.187,.127,.108),black,.032,3)
    rbox('chrome',(.94,.544,1.06),(.148,.008,.082),'#92a1b3')
    rbox('matte',(.799,.607,1.016),(.245,.08,.045),black,.014)
    rbox('matte',(0,0,.15),(1.43,1.69,.044),black,0,mirror=False)
    for F in (FA,RA):
        t=np.linspace(-.46,math.pi+.46,14 if LOD else 36)
        P=np.array([(x,F+r*math.cos(k),WR+r*math.sin(k)) for k in t for x,r in [(.79,.339),(.845,.339),(.84,.353),(.816,.38),(.787,.389)]])
        T=[q for i in range(len(t)-1) for j in range(i*5,i*5+4) for q in [(j,j+1,j+5),(j+1,j+6,j+5)]]
        put('matte',P,T,'#1c1d21')
    cylF('chrome',(.592,1.787,.333),.061,.062,'#94989a')
    cylF('head',(.592,1.806,.333),.049,.039,'#ffffff')
    rbox('matte',(0,-1.388,1.327),(1.32,.207,.042),black,.017,mirror=False)
    rbox('tail',(0,-1.499,1.318),(.336,.014,.022),'#ffffff',.005,mirror=False)
    rbox('matte',(0,-1.327,1.30),(1.19,.111,.065),black,.012,mirror=False)
    if not LOD:
        # Bagajdaki krom 106 yazısı, tırtıklı stop camı ve ön tampon derzi
        for i,segments in enumerate(('bc','abcdef','acdefg')):
            for key,(dx,z,w,h) in zip('abcdefg',[(0,.03,.032,.006),(.016,.015,.006,.03),(.016,-.015,.006,.03),(0,-.03,.032,.006),(-.016,-.015,.006,.03),(-.016,.015,.006,.03),(0,0,.032,.006)]):
                if key in segments:
                    x=.317+.051*i+dx
                    rbox('chrome',(x,surfF(x,.851+z,False)-.005,.851+z),(w,.007,h),'#c7c9ce',0,mirror=False)
        for y in (.835,.856,.877,.898,.919):
            s=np.linspace(SL-.78,SL-.54,12)
            P=np.vstack([wall(s,vy(s,h)) for h in (y,y+.003)])+[0,-.003,0]
            put('chrome',P,[(i,i+12,i+1) for i in range(11)]+[(i+1,i+12,i+13) for i in range(11)],'#84141b')
        rbox('matte',(.814,-.43,.811),(.029,.169,.054),black,.014)
        rbox('chrome',(.83,-.43,.821),(.008,.133,.012),'#43454a')
        for z in (.29,.329,.368):
            rbox('matte',(0,1.815,z),(.865,.01,.012),'#444449',0,mirror=False)
        for z in (.687,.72,.743):
            rbox('chrome',(0,1.79,z),(.68,.009,.009),'#47484d',0,mirror=False)
        for x in (.438,.614):
            f=surfF(x,.706)
            cylF('chrome',(x,f,.706),.05,.013,'#a5acb9')
            cylF('head',(x,f+.008,.706),.033,.008,'#ffffff')
        rbox('chrome',(0,1.803,.729),(.106,.021,.119),'#acb2ba',.01,mirror=False)
        rbox('matte',(0,1.816,.729),(.09,.01,.104),'#182334',.004,mirror=False)
        for x,z,w,h,a in [(0,.748,.05,.022,0),(.005,.717,.017,.054,-.5),(-.018,.731,.032,.009,.3),(-.012,.697,.034,.009,0),(.025,.724,.007,.043,.2)]:
            rbox('chrome',(x,1.823,z),(w,.005,h),'#d7dade',0,mirror=False,rx=0,taper=lambda v: setattr(v,'x',v.x+a*v.z))
        rbox('matte',(0,-1.668,1.055),(.055,.046,.045),black,.008,mirror=False)
        rbox('matte',(.227,-1.66,1.056),(.47,.023,.016),black,.005,mirror=False)
        rbox('matte',(0,.041,1.446),(.012,.012,.238),black,0,mirror=False,rx=.67)
        rbox('matte',(0,.111,1.362),(.04,.056,.034),black,.008,mirror=False)
        rbox('chrome',(.454,1.846,.317),(.063,.041,.032),'#ed1822',.012,mirror=False)
    # sinyaller: oyunda yanıp sönen parçalar (L sol, R sağ)
    for nm, sg in (('L',-1),('R',1)):
        for a,b,y0,y1 in ((.75,.852,.701,.76),(SL-.796,SL-.541,.693,.731)):
            n=6; s=np.linspace(a,b,n); lo=wall(s,vy(s,y0)); hi=wall(s,vy(s,y1))
            P = np.vstack([lo, hi]); T = [t for i in range(n-1) for t in ((i, i+1, i+n), (i+1, i+n+1, i+n))]; N = vnorm(P, np.array(T)); N *= np.sign(np.mean(N[:, 0]))
            T = np.array(T);
            if np.mean(np.cross(P[T[:, 1]]-P[T[:, 0]], P[T[:, 2]]-P[T[:, 0]])[:, 0]) < 0: T = T[:, ::-1]
            P = P+N*.010
            put(nm, P*[sg, 1, 1], T if sg > 0 else T[:, ::-1], '#ffffff', mirror=False)

# ---- teker: x ekseni, dış yüz +x ----
def lathe(prof, n, col, name):
    P, T = [], []; m = len(prof)
    for i in range(n):
        a = i/n*math.tau; P += [(x, r*math.cos(a), r*math.sin(a)) for x, r in prof]
        for j in range(m-1): p, q = i*m+j, ((i+1) % n)*m+j; T += [(p, q, p+1), (q, q+1, p+1)]
    put(name, P, T, col, mirror=False)
def build_wheel():
    n=12 if LOD else 44; w=.1025
    lathe([(-w,.214),(-w,.27),(-.073,.3),(.073,.3),(w,.27),(w,.214)] if LOD else [(-w,.214),(-w,.25),(-.094,.28),(-.077,.297),(-.064,.30),(.064,.30),(.077,.297),(.094,.28),(w,.25),(w,.214)],n,'#19191c','tyre')
    lip='#ffd400'; c='#29292d'; dk='#141416'
    lathe([(w-.020,.214),(w-.004,.217),(w+.002,.221),(w-.002,.222),(w-.014,.219)], n, lip, 'rim')
    lathe([(-w+.02,.215),(-w+.03,.215),(-.02,.205),(w-.022,.214)], n, dk, 'rim')
    if LOD: lathe([(.02,.0),(.05,.05),(.078,.212)][::1], n, c, 'rim'); return
    for k in range(5):                               # 5 kol
        for sg in (0,):
            a0 = k/5*math.tau+sg*.17; a1 = k/5*math.tau+sg*.30; q = []
            for t in np.linspace(0, 1, 7):
                r = .040+t*.180; a = a0+(a1-a0)*t; hw = .041-.014*t; x = .052+.036*t**1.4; d = np.array([math.cos(a), math.sin(a)]); m = np.array([-d[1], d[0]])
                for off, dx in ((-1,-.030),(-1,-.004),(-.62,.004),(.62,.004),(1,-.004),(1,-.030)): p = d*r+m*hw*off; q.append((x+dx, p[0], p[1]))
            T = [t for i in range(6) for j in range(5) for t in ((i*6+j, i*6+j+1, i*6+j+6), (i*6+j+1, i*6+j+7, i*6+j+6))]; P = np.array(q); T = np.array(T)
            nn = np.cross(P[T[:, 1]]-P[T[:, 0]], P[T[:, 2]]-P[T[:, 0]]);
            if nn[4, 0] < 0: T = T[:, ::-1]
            put('rim', P, T, c, mirror=False)
    lathe([(.030,.066),(.052,.062),(.062,.040),(.066,.034),(.067,0)], 30, c, 'rim'); lathe([(.0675,.030),(.071,.027),(.072,0)], 24, lip, 'rim')
    for k in range(5):
        a = (k+.5)/5*math.tau; bm = bmesh.new(); from mathutils import Matrix
        bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=.009, radius2=.008, depth=.016, matrix=Matrix.Translation((.060, .050*math.cos(a), .050*math.sin(a))) @ Matrix.Rotation(math.pi/2, 4, 'Y')); bm_put('rim', bm, '#5a6068', False)

# ---- kapı, kaput, bagaj aralıkları ve hatlar: doku çizgisi ----
def grooves():
    def rnd(p):                                       # köşeleri yumuşat (Chaikin)
        for _ in range(3): p = [p[0]]+[q for a, b in zip(p, p[1:]) for q in ((a[0]*.75+b[0]*.25, a[1]*.75+b[1]*.25), (a[0]*.25+b[0]*.75, a[1]*.25+b[1]*.75))]+[p[-1]]
        return p
    W = lambda pts, w=2.6, d=1: GROOVE.append((np.array([(14+s*PXM, 12+vv*PXM) for s, vv in [(s, float(np.clip(vy(s, y), 0, VR))*WY) for s, y in dens(rnd(pts), .02, False)]]), w, d))
    S = lambda F: float(sF(F))
    W([(S(.729),.997),(S(.729),.34),(S(.729),.239),(S(.65),.239),(S(-.49),.239),(S(-.586),.239),(S(-.586),.35),(S(-.58),.994)])
    W([(SL-.495,.989),(SL-.496,.55),(SL,.55)])
    W([(0,.612),(.5,.612),(.85,.632)])
    C = lambda pts, w=2.6, d=1: GROOVE.append((np.array([(14+(2.34-F)*PXM, 365+x*PXM) for x, F in dens(rnd(pts), .02, False)]), w, d))
    C([(.674,.752),(.675,1.4),(.639,1.75)])
    C([(0,.822),(.52,.818),(.674,.752)])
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
    LOD = lod; GAP = .199 if lod else (.063 if FAST else .046); PARTS.clear(); rows(); build_wall(); build_cap(); build_gh(); build_bits(); build_wheel(); out = {}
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
bpy.context.scene['not'] = 'p106.py ile üretildi'
MODEL = 'p106'
exec(open(os.path.join(HERE,'fc5_out.py'),encoding='utf8').read())
