# Fiat Fiorino panelvan | blender -b --factory-startup -P models/fiorino.py
# Oyundaki 3,86 × 1,72 m gövde. 106 ile aynı yüzey üçgenleme ve FC5 doku pişirme yöntemi.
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
FA, RA, WR, TX = 1.18, -1.33, .31, .735
ARCH, Y0 = .357, .17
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
PLAN = np.array([(0,1.93),(.34,1.911),(.53,1.87),(.681,1.788),(.772,1.674),(.827,1.48),(.842,1.21),(.838,.69),(.84,0),(.84,-.8),(.844,-1.39),(.834,-1.70),(.81,-1.811),(.74,-1.882),(.58,-1.915),(.29,-1.925),(0,-1.93)])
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
ysh = curve([(1.94,.791),(1.78,.845),(1.57,.913),(1.22,1.004),(1.04,1.032),(.8,1.042),(0,1.049),(-1.75,1.054),(-1.94,1.057)])
def deck(x,F):
    return ysh(F)+.024*(1-(x/.85)**2)+.013*np.exp(-((x-.54+.32*(F-1.18))/.06)**2)*sst(1.03,1.27,F)
yc = curve([(-2,.986),(0,.963),(1.6,.868),(2,.78)])
iF = curve([(.17,.104),(.27,.043),(.38,.004),(.54,0),(.61,.019),(.71,.053),(.8,.096),(.9,.12)])
iR = curve([(.17,.068),(.32,.004),(.47,0),(.55,.009),(.60,.05),(.71,.056),(1.06,.063)])
def iS(y,F):
    return .009*np.exp(-((y-.62)/.16)**2)+.024*sst(.92,1.05,y)+.041*(1-sst(.16,.35,y))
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
FM = -.387
def ring(w, Ff, Fr, n, s):                          # s: 0 ön orta .. 1 arka orta
    th = np.asarray(s)*math.pi; c, sn = np.cos(th), np.sin(th)
    x = w*np.abs(sn)**(2/n); F = FM + np.where(c > 0, Ff-FM, FM-Fr)*np.sign(c)*np.abs(c)**(2/n); return x, F
roofY = lambda x,F: 1.69-.084*x*x-.018*(F+.74)**2+.008*sst(-1.68,-1.45,F)*(1-sst(-.48,-.28,F))*np.cos(x*26)**20
# eşit aralık için taban halkasını yay uzunluğuna göre numarala
_th = np.r_[0, np.geomspace(1e-7, .5, 1500)]; _th = np.r_[_th, 1-_th[::-1][1:]]
_rx, _rF = ring(.794, 1.042, -1.852, 9.4, _th); _rs = np.r_[0, np.cumsum(np.hypot(np.diff(_rx), np.diff(_rF)))]; GL = _rs[-1]
VG = .93
def gh(s, v):
    s, v = np.asarray(s, float), np.asarray(v, float); t = np.interp(s, _rs, _th)
    bx, bF = np.interp(s, _rs, _rx), np.interp(s, _rs, _rF); tx, tF = ring(.731, .423, -1.747, 8.1, t)
    w = np.clip(v/VG, 0, 1); ph = np.clip((v-VG)/(1-VG), 0, 1)*math.radians(70); r = .05
    yb = deck(bx, bF); yt = roofY(tx*.94, FM+(tF-FM)*.95) - r*.93; bul = 4*w*(1-w)
    x, F = bx+(tx-bx)*w, bF+(tF-bF)*w; l = np.hypot(tx/.585, (tF-FM)/.7)+1e-6; nx, nf = tx/.585/l, (tF-FM)/.7/l
    k = bul*.009; y = yb+(yt-yb)*w; q = np.clip((v-VG)/(1-VG), 0, 1)
    # cam eğiminden tavana teğet geçiş (ikinci derece Bezier), üst uç tam tavan yüzeyinde
    h = .042; Dx, DF = (tx-bx)/(yt-yb)*h, (tF-bF)/(yt-yb)*h; x1, F1 = tx+Dx, tF+DF; x2, F2 = x1-nx*.05, F1-nf*.05; b1, b2 = 2*q*(1-q), q*q; b0 = (1-q)**2
    X = np.where(q > 0, b0*tx+b1*x1+b2*x2, x+nx*k); Y = np.where(q > 0, b0*tF+b1*F1+b2*F2, F+nf*k*.9); Z = np.where(q > 0, b0*yt+b1*(yt+h)+b2*roofY(x2, F2), y)
    return np.stack([np.maximum(X, 0), Y, Z], -1)
GY = .655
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
PXM = 285
def uvw(P2): return np.c_[(14+P2[:, 0]*PXM)/TW, (12+P2[:, 1]*PXM)/TH]                 # yan duvar
def uvc(P3): return np.c_[(14+(2.34-P3[:, 1])*PXM)/TW, (365+np.abs(P3[:, 0])*PXM)/TH]  # kaput ve bagaj
def uvg(P2): return np.c_[(14+P2[:, 0]*PXM)/TW, (725+P2[:, 1]*PXM)/TH]
def uvr(P3): return np.c_[(1390+(.47-P3[:, 1])*PXM)/TW, (725+np.abs(P3[:, 0])*PXM)/TH]
GROOVE = []                                         # (piksel çizgisi, genişlik px, derinlik)

# ---- yan duvar bölgeleri (s, y) ----
arch = lambda A, r=ARCH: [(s, v*WY) for s, v in [(float(sF(A+r*math.cos(t))), WR+r*math.sin(t)) for t in np.linspace(math.radians(-27), math.radians(207), 19 if LOD else 41)] for v in [float(np.clip(vy(s, v), 0, VR))]]
def archpoly(A): a = arch(A); return [(a[0][0], -.02)] + a + [(a[-1][0], -.02)]
def rect(a,b,c,d):
    return [(a,c),(b,c),(b,d),(a,d)]
black = '#151619'
plastic = '#303239'
REG = [
 ('matte',plastic,0,[(0,.17),(.98,.17),(1.09,.26),(1.13,.531),(.94,.601),(0,.601)]),
 ('chrome','#0e1014',.025,[(0,.273),(.424,.273),(.487,.471),(0,.471)]),
 ('matte','#17191c',.014,[(0,.63),(.256,.644),(.302,.739),(0,.743)]),
 ('chrome','#282b32',.011,[(.317,.621),(.573,.625),(.82,.686),(1.024,.836),(.971,.884),(.697,.804),(.36,.747)]),
 ('head','#ffffff',.006,[(.345,.647),(.535,.649),(.773,.701),(.886,.806),(.68,.771),(.372,.732)]),
 ('chrome','#c2c7ce',0,[(.79,.708),(.984,.835),(.957,.858),(.887,.816)]),
 ('chrome','#15161a',.025,[(.557,.294),(.797,.307),(.824,.471),(.599,.478)]),
 ('matte',plastic,0,rect(float(sF(.798)),float(sF(-.948)),.498,.61)),
 ('matte',plastic,0,rect(SL-1.007,SL,.17,.55)),
 ('matte','#641218',0,rect(SL-.853,SL-.67,.684,1.025)),
 ('chrome','#ccccca',0,rect(SL-.826,SL-.686,.701,.791)),
 ('chrome','#e69432',0,rect(SL-.826,SL-.686,.805,.883)),
 ('tail','#ffffff',0,rect(SL-.831,SL-.681,.897,1.01))]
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
    P2,T = tri(outer, [(x,F) for F in np.arange(-1.93,1.93,GAP) for x in np.arange(GAP*.7,.83,GAP)])
    P = np.c_[P2,deck(P2[:,0],P2[:,1])]
    put('paint',P,T,uv=uvc(P))
def build_gh():
    def shape(poly): return dens([(s,v*GY) for s,v in poly], .135 if LOD else .046)
    def back(poly): return shape([(GL-s,v) for s,v in poly])
    regs = [
      ('matte',black,shape([(0,.003),(.76,.003),(.714,.837),(.631,.934),(0,.942)])),
      ('glass','#253443',shape([(0,.078),(.713,.078),(.682,.813),(.608,.892),(0,.895)])),
      ('matte',black,back([(.032,.106),(.626,.106),(.642,.773),(.62,.83),(.037,.83)])),
      ('glass','#131f2a',back([(.066,.147),(.591,.147),(.607,.746),(.583,.79),(.066,.79)])),
      ('matte',black,shape([(.899,.016),(2.258,.016),(2.24,.846),(2.184,.909),(1.093,.909),(.975,.764)])),
      ('glass','#172534',shape([(1.086,.073),(2.13,.073),(2.13,.834),(1.116,.834),(1.023,.725)])),
      ('matte','#571317',back([(.69,.001),(.856,.001),(.827,.46),(.724,.417)])),
      ('tail','#ffffff',back([(.702,.003),(.838,.003),(.814,.427),(.735,.399)]))]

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
    P2, T = tri(ou, [(x, F) for F in np.arange(-1.76, .43, GAP) for x in np.arange(GAP*.7, .75, GAP)]); P = np.c_[P2, roofY(P2[:, 0], P2[:, 1])]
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
    # Dış aynalar, yük bölmesi ve kısa anten
    rbox('matte',(.956,.863,1.131),(.195,.13,.169),black,.034,3)
    rbox('chrome',(.96,.796,1.131),(.142,.009,.123),'#96abba')
    rbox('matte',(.843,.866,1.082),(.222,.102,.051),black,.013)
    # Yük bölmesi sacı ve iki arka cama görüş sağlayan çerçeveli açıklık
    rbox('matte',(0,-.477,.898),(1.444,.038,.537),'#37393d',.008,mirror=False)
    rbox('matte',(0,-.477,1.561),(1.444,.038,.067),'#37393d',.008,mirror=False)
    rbox('matte',(.568,-.477,1.347),(.308,.038,.378),'#37393d',.008)
    for z in (1.165,1.532):
        rbox('matte',(0,-.477,z),(.864,.046,.022),black,.007,mirror=False)
    rbox('matte',(.415,-.477,1.349),(.022,.046,.376),black,.007)
    rbox('matte',(0,.39,1.672),(.051,.073,.035),black,.011,mirror=False)
    rbox('matte',(0,.34,1.748),(.01,.011,.178),black,0,mirror=False,rx=.59)
    rbox('matte',(0,0,.192),(1.495,1.744,.035),black,0,mirror=False)
    # Kırmızı rozet ve panjur
    cylF('chrome',(0,1.899,.689),.065,.028,'#c6c9cf',28,False)
    cylF('matte',(0,1.917,.689),.055,.014,'#a70c21',28,False)
    cylF('chrome',(.607,1.811,.379),.061,.065,'#a0a3a7')
    cylF('head',(.607,1.828,.379),.043,.036,'#ffffff')
    # Dik stopun omuz kıvrımından geçen bağlantı parçası
    rbox('matte',(.736,-1.798,1.086),(.128,.097,.398),'#53151a',.027,3)
    rbox('tail',(.736,-1.85,1.085),(.107,.02,.352),'#ffffff',.009)
    if not LOD:
        for y in (1.011,1.039,1.067,1.095,1.123,1.151,1.179,1.207,1.235):
            rbox('chrome',(.736,-1.862,y),(.098,.005,.004),'#a62a2d',0)
    # Çift arka kapı, kollar, üçüncü stop, egzoz
    rbox('tail',(0,-1.807,1.617),(.337,.095,.035),'#ffffff',.008,mirror=False)
    rbox('matte',(.13,-1.876,.999),(.155,.032,.05),black,.011,mirror=False)
    rbox('matte',(.842,-.211,.938),(.033,.166,.046),black,.014)
    rbox('matte',(.841,-.607,.932),(.032,.144,.049),black,.013,mirror=False)
    rbox('matte',(.793,-1.337,1.206),(.029,.538,.032),black,.006,mirror=False)
    cylF('chrome',(.55,-1.883,.216),.037,.115,'#737577',18,False)
    cylF('matte',(.55,-1.938,.216),.029,.012,'#0a0b0c',18,False)
    if not LOD:
        for x,y,w,h in [(-.03,.69,.006,.044),(-.023,.71,.015,.005),(-.023,.691,.015,.005),(-.009,.69,.006,.044),(.005,.69,.005,.044),(.016,.69,.005,.044),(.011,.71,.012,.005),(.011,.69,.012,.005),(.032,.69,.005,.044),(.032,.71,.019,.005)]:
            rbox('chrome',(x,1.925,y),(w,.003,h),'#f4f3e8',0,mirror=False)
        for z in (.658,.69,.718):
            rbox('chrome',(0,1.875,z),(.473,.014,.01),'#858890',0,mirror=False)
        for z in (.301,.337,.374,.41,.447):
            rbox('matte',(0,1.897,z),(.836,.014,.01),'#404247',0,mirror=False)
        for x in (.42,.58):
            y=.696+(x-.42)*.113
            f=surfF(x,y)
            cylF('chrome',(x,f,y),.055,.013,'#939ba5')
            cylF('head',(x,f+.009,y),.042,.012,'#ffffff')
        rbox('chrome',(.843,1.077,.838),(.023,.078,.028),'#eba233')
        for z in (.749,.96):
            rbox('matte',(.67,-1.859,z),(.056,.032,.036),'#4d5155',.004)
        rbox('chrome',(.618,-1.912,.396),(.144,.038,.041),'#ba1831',.007)
        for x in (.285,):
            rbox('matte',(x,-1.854,1.149),(.438,.04,.016),black,.004,mirror=False)
        rbox('matte',(0,-1.872,.696),(.579,.016,.142),'#36393e',.007,mirror=False)
        for x in (.382,.657):
            rbox('matte',(x,1.027,1.094),(.253,.022,.013),black,.003)

    # sinyaller: oyunda yanıp sönen parçalar (L sol, R sağ)
    for nm, sg in (('L',-1),('R',1)):
        for a,b,y0,y1 in ((.879,.95,.8,.832),(SL-.821,SL-.691,.813,.875)):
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
    from mathutils import Matrix
    n=16 if LOD else 44
    lathe([(-.092,.19),(-.092,.257),(-.077,.30),(-.063,.31),(.063,.31),(.077,.30),(.092,.257),(.092,.19)],n,'#1a1c1f','tyre')
    silver='#acb2ba'
    lathe([(-.08,.193),(.08,.197),(.092,.201),(.095,.189),(.08,.177),(.074,.16),(.084,.12),(.093,.084),(.081,.073),(.084,.0)],n,silver,'rim')
    if LOD:return
    lathe([(.082,.048),(.099,.041),(.101,.0)],22,black,'rim')
    for num,r,rad,h,x,col in [(14,.141,.019,.009,.082,black),(4,.063,.01,.015,.089,'#454649')]:
        for i in range(num):
            a=math.tau*i/num
            bm=bmesh.new()
            bmesh.ops.create_cone(bm,cap_ends=True,segments=12,radius1=rad,radius2=rad*.92,depth=h,matrix=Matrix.Translation((x,r*math.cos(a),r*math.sin(a))) @ Matrix.Rotation(math.pi/2,4,'Y'))
            bm_put('rim',bm,col,False)


def grooves():
    def rnd(p):                                       # köşeleri yumuşat (Chaikin)
        for _ in range(3): p = [p[0]]+[q for a, b in zip(p, p[1:]) for q in ((a[0]*.75+b[0]*.25, a[1]*.75+b[1]*.25), (a[0]*.25+b[0]*.75, a[1]*.25+b[1]*.75))]+[p[-1]]
        return p
    W = lambda pts, w=2.6, d=1: GROOVE.append((np.array([(14+s*PXM, 12+vv*PXM) for s, vv in [(s, float(np.clip(vy(s, y), 0, VR))*WY) for s, y in dens(rnd(pts), .02, False)]]), w, d))
    S = lambda F: float(sF(F))
    W([(S(.787),1.06),(S(.77),.37),(S(.737),.27),(S(.64),.257),(S(-.26),.257),(S(-.37),.269),(S(-.39),.384),(S(-.39),1.062)])
    W([(S(-.463),1.06),(S(-.463),.27),(S(-.85),.27),(S(-.92),.476),(S(-1.21),.762),(S(-1.215),1.07)])
    W([(SL-.663,1.07),(SL-.658,.56),(SL,.56)])
    W([(SL,1.08),(SL,.558)],3.2)
    W([(0,.606),(.496,.606),(.89,.635)])
    G=lambda pts,w=2.7,d=1: GROOVE.append((np.array([(14+s*PXM,725+v*GY*PXM) for s,v in pts]),w,d))
    G([(GL,.005),(GL,.927)],3.5)
    G([(GL-.658,.005),(GL-.66,.848),(GL-.576,.912),(GL,.927)])
    G([(2.26,0),(2.26,.88),(2.3,.92),(GL-1.18,.92),(GL-1.12,.85),(GL-1.12,0)],6,.44)
    G([(2.35,.106),(2.35,.775),(2.42,.833),(GL-1.28,.833),(GL-1.235,.768),(GL-1.235,.106),(2.35,.106)],10,.31)
    C = lambda pts, w=2.6, d=1: GROOVE.append((np.array([(14+(2.34-F)*PXM, 365+x*PXM) for x, F in dens(rnd(pts), .02, False)]), w, d))
    C([(.638,1.0),(.64,1.52),(.507,1.785)])
    C([(0,1.077),(.55,1.052),(.638,1.0)])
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
    LOD = lod; GAP = .199 if lod else (.063 if FAST else .050); PARTS.clear(); rows(); build_wall(); build_cap(); build_gh(); build_bits(); build_wheel(); out = {}
    for name, L in PARTS.items():
        P = np.vstack([p for p, *_ in L]); b = np.cumsum([0]+[len(p) for p, *_ in L]); T = np.vstack([t+b[i] for i, (_, t, _, _) in enumerate(L)]); U = np.vstack([u for *_, u, _ in L]); K = np.vstack([np.tile(c, (len(p), 1)) for p, _, _, c in L])
        nm = name+('_lod' if lod else ''); me = bpy.data.meshes.new(nm); me.from_pydata(P.tolist(), [], T.tolist()); uv = me.uv_layers.new(name='UVMap'); ca = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
        li = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', li); uv.data.foreach_set('uv', U[li].ravel()); ca.data.foreach_set('color', np.c_[K, np.ones(len(K))].astype(np.float32).ravel())
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-4); bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-5); bm.to_mesh(me); bm.free()
        ob = bpy.data.objects.new(nm, me); bpy.context.collection.objects.link(ob); me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(34)); out[name] = ob
    n = {k: len(o.data.polygons) for k, o in out.items()}; print('LOD' if lod else 'ANA', n, 'dosyadaki', sum(n.values()), 'ekrandaki', sum(n.values())+3*(n['rim']+n['tyre'])); return out
bpy.ops.wm.read_factory_settings(use_empty=True)
main = make(False)
# Tek taraftaki kızak, kol ve sileceğin gölgesi aynalı UV'de karşı tarafa taşınmasın.
main['matte'].hide_render = True
far = make(True)
bpy.context.scene['not'] = 'fiorino.py ile üretildi'
MODEL = 'fiorino'
exec(open(os.path.join(HERE,'fc5_out.py'),encoding='utf8').read())
