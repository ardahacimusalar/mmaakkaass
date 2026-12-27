# Honda Civic FC5: gövde bu betikle sıfırdan çizilir, hazır model ya da doku kullanılmaz.
# Çalıştırma: blender -b --factory-startup -P models/fc5.py -- [--render klasör] [--fast]
# Çıktı: models/fc5.glb, models/fc5.blend. Ölçüler index.html PDEF civic ile aynı (L 4.65, W 1.8, dingil 2.7, iz 1.54, teker 0.33).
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
FA, RA, WR, TX = 1.395, -1.305, 0.33, 0.77      # dingiller, teker yarıçapı, yarım iz
ARCH = 0.372
Y0 = 0.165                                        # gövde altı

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
PLAN = np.array([(0,2.325),(.2,2.318),(.4,2.285),(.58,2.215),(.72,2.10),(.81,1.94),(.86,1.72),(.885,1.40),(.888,1.0),(.886,.5),(.886,0),
                 (.888,-.6),(.893,-1.0),(.89,-1.4),(.872,-1.75),(.835,-2.0),(.765,-2.165),(.64,-2.26),(.44,-2.305),(.2,-2.322),(0,-2.325)])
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
ysh = curve([(2.33,.655),(2.24,.695),(2.1,.752),(1.9,.808),(1.6,.858),(1.3,.888),(1.0,.908),(.5,.93),(0,.948),(-.6,.966),(-1.2,.985),(-1.8,1.003),(-2.15,1.012),(-2.33,1.016)])
crown = curve([(2.33,.045),(1.9,.05),(1.2,.05),(.8,.04),(0,.03),(-1.6,.03),(-2.33,.022)])
def deck(x, F):
    x = np.abs(x); y = ysh(F) + crown(F)*(1-(x/.86)**2)
    rx = .30 + .20*np.clip((2.2-F)/1.2, 0, 1)      # kaput üstü hat
    y = y + .010*np.exp(-((x-rx)/.05)**2)*sst(1.0, 1.3, F)*(1-sst(2.0, 2.25, F))
    return y + .016*np.exp(-((F+2.27)/.05)**2)     # bagaj ucu dudağı
yc = curve([(2.0,.715),(1.6,.748),(1.0,.772),(0,.806),(-1.0,.848),(-1.8,.888),(-2.3,.90)])  # omuz çizgisi
iF = curve([(.15,.12),(.2,.07),(.27,.03),(.36,.008),(.46,0),(.56,.006),(.64,.022),(.70,.05),(.76,.10)])
iR = curve([(.15,.10),(.22,.055),(.32,.012),(.42,0),(.56,.004),(.62,.022),(.72,.034),(.85,.036),(.95,.026),(1.0,.012),(1.05,.016)])
def iS(y, F):
    t = y - yc(F); lo = curve([(.15,.05),(.21,.022),(.3,.006),(.4,0),(1.2,0)])(y)
    k = sst(-2.1, -1.8, F)*(1-sst(1.75, 1.95, F))
    return lo + k*np.where(t < 0, .017*np.exp(-((t+.06)/.07)**2)*(1-np.exp(t/.04)), .16*np.maximum(t, 0)+1.3*np.maximum(t, 0)**2) + (1-k)*np.maximum(y-.66, 0)**2*.9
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
FM = -.40
def ring(w, Ff, Fr, n, s):                          # s: 0 ön orta .. 1 arka orta
    th = np.asarray(s)*math.pi; c, sn = np.cos(th), np.sin(th)
    x = w*np.abs(sn)**(2/n); F = FM + np.where(c > 0, Ff-FM, FM-Fr)*np.sign(c)*np.abs(c)**(2/n); return x, F
roofY = lambda x, F: 1.418 - .125*x**2 - np.where(F > -.15, .20*(F+.15)**2, .125*(F+.15)**2)
# eşit aralık için taban halkasını yay uzunluğuna göre numarala
_th = np.r_[0, np.geomspace(1e-7, .5, 1500)]; _th = np.r_[_th, 1-_th[::-1][1:]]
_rx, _rF = ring(.765, 1.03, -1.86, 5.0, _th); _rs = np.r_[0, np.cumsum(np.hypot(np.diff(_rx), np.diff(_rF)))]; GL = _rs[-1]
VG = .93
def gh(s, v):
    s, v = np.asarray(s, float), np.asarray(v, float); t = np.interp(s, _rs, _th)
    bx, bF = np.interp(s, _rs, _rx), np.interp(s, _rs, _rF); tx, tF = ring(.585, .235, -.93, 4.2, t)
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
PXM = 2020/max(SL, 4.7)
def uvw(P2): return np.c_[(14+P2[:, 0]*PXM)/TW, (12+P2[:, 1]*PXM)/TH]                 # yan duvar
def uvc(P3): return np.c_[(14+(2.34-P3[:, 1])*PXM)/TW, (365+np.abs(P3[:, 0])*PXM)/TH]  # kaput ve bagaj
def uvg(P2): return np.c_[(14+P2[:, 0]*PXM)/TW, (725+P2[:, 1]*PXM)/TH]
def uvr(P3): return np.c_[(1560+(.30-P3[:, 1])*PXM)/TW, (725+np.abs(P3[:, 0])*PXM)/TH]
GROOVE = []                                         # (piksel çizgisi, genişlik px, derinlik)

# ---- yan duvar bölgeleri (s, y) ----
arch = lambda A, r=ARCH: [(s, v*WY) for s, v in [(float(sF(A+r*math.cos(t))), WR+r*math.sin(t)) for t in np.linspace(math.radians(-27), math.radians(207), 19 if LOD else 41)] for v in [float(np.clip(vy(s, v), 0, VR))]]
def archpoly(A): a = arch(A); return [(a[0][0], -.02)] + a + [(a[-1][0], -.02)]
lampO = [(.335,.640),(.50,.640),(.70,.650),(.90,.672),(1.08,.712),(1.26,.782),(1.20,.790),(1.02,.763),(.84,.735),(.66,.712),(.48,.692),(.335,.683)]
def lampAt(u, w):                                   # far içi koordinat: u içten dışa, w alttan üste
    lo = curve([(p[0], p[1]) for p in lampO[:6]]); hi = curve([(p[0], p[1]) for p in lampO[7:]] + [(1.25,.794)]); s = .345+u*.86; return s, lo(s)+(hi(s)-lo(s))*w
def lampq(u0, u1, w0, w1, n=8):
    return [tuple(map(float, lampAt(u0+(u1-u0)*i/n, w0))) for i in range(n+1)]+[tuple(map(float, lampAt(u1-(u1-u0)*i/n, w1))) for i in range(n+1)]
REG = [  # ad, renk, içeri alma, çokgen(ler); sonra gelen öncekinin üstüne yazar
 ('chrome','#14161a',-.004,[(0,.640),(.335,.640),(.335,.683),(.2,.690),(0,.694)]),                     # koyu kanat
 ('chrome','#dfe4e9',-.007,[(0,.675),(.2,.671),(.335,.662),(.335,.683),(.2,.690),(0,.694)]),
 ('matte','#0b0c0e',.03,[(0,.560),(.40,.560),(.47,.628),(.30,.632),(0,.632)]),                        # ızgara
 ('matte','#0b0c0e',.04,[(0,.235),(.50,.235),(.56,.27),(.46,.475),(.36,.50),(0,.505)]),               # alt hava girişi
 ('matte','#0b0c0e',.03,[(.66,.27),(.98,.30),(1.01,.36),(1.03,.515),(.86,.50),(.70,.44),(.63,.33)]),  # sis yuvası
 ('chrome','#0d1116',.004,lampO),
 ('head','#ffffff',.006,lampq(.02,.965,.05,.24)),
 *[('chrome','#aab4bf',.009,lampq(.20+i*.165,.20+i*.165+.145,.36,.90,3)) for i in range(4)],
 *[('head','#ffffff',.006,lampq(.20+i*.165+.028,.20+i*.165+.117,.46,.80,3)) for i in range(4)],
]
def strip(pts, w):                                  # stop lambası şeridi (arka x, y)
    q = np.array([(x, y) for x, y in pts]); L, Rr = [], []
    for i in range(len(q)):
        a = q[max(i-1, 0)]; b = q[min(i+1, len(q)-1)]; d0 = q[i]-a; d1 = b-q[i]; u = [d/(np.linalg.norm(d)) for d in (d0, d1) if np.linalg.norm(d) > 1e-9]
        t = sum(u); t /= np.linalg.norm(t); n = np.array([-t[1], t[0]]); k = w[i]/2/max(.55, abs(np.dot(n, [-u[0][1], u[0][0]]))); L.append(q[i]+n*k); Rr.append(q[i]-n*k)
    return [(float(SL-p[0]), float(p[1])) for p in L+Rr[::-1]]
TC = [(.300,.888),(.55,.915),(.80,.940),(.93,.925),(.975,.868),(.93,.790),(.84,.748),(.52,.728)]  # C biçimi: bagajdan dış köşeye, geri içe
REG += [
 ('matte','#4a070d',-.003,strip(TC,[.05,.066,.082,.088,.084,.078,.066,.046])),
 ('tail','#ffffff',-.006,strip([(.318,.890),*TC[1:7],(.54,.729)],[.022,.030,.038,.042,.042,.038,.030,.020])),
 ('chrome','#cbd3da',-.004,[(SL-.60,.800),(SL-.42,.792),(SL-.42,.824),(SL-.60,.836)]),
 ('matte','#0e0f11',.008,[(SL,.17),(SL-.80,.17),(SL-.86,.235),(SL-.70,.300),(SL-.62,.355),(SL,.355)]), # difüzör
 ('matte','#0e0f11',.014,[(SL-.80,.345),(SL-.92,.375),(SL-.95,.56),(SL-.87,.545)]),
 ('chrome','#8a1016',.008,[(SL-.83,.375),(SL-.885,.39),(SL-.905,.525),(SL-.87,.518)]),
]
def build_wall():
    polys, lines = [], []
    regs = [(n, c, d, wpoly(p, .05 if LOD else .025)) for n, c, d, p in REG]
    A = [archpoly(FA), archpoly(RA)]; g = GAP
    top = [(s, WY) for s in SROW]; outer = [(s, 0.) for s in SROW[::-1]][::-1]
    out = [(s, 0.) for s in SROW] + [(SL, WY*k) for k in np.linspace(0, 1, 14)[1:-1]] + top[::-1] + [(0., WY*k) for k in np.linspace(1, 0, 14)[1:-1]]
    cr = [(s, float(vy(s, yc(plan(s)[1])))*WY) for s in np.arange(float(sF(1.72)), float(sF(-1.93)), .05)]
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
    cowl = dens([(0,1.10),(.45,1.045),(.66,.93),(.72,.80),(.7655,.60),(.60,.5),(0,.9)], .05)
    grid = [(x, F) for F in np.arange(-2.3, 2.32, GAP) for x in np.arange(GAP*.7, .9, GAP)]
    P2, T = tri(outer, grid, [], [l for l in [dens([(0,1.10),(.45,1.045),(.66,.93),(.735,.78)], .05, False)]])
    P = np.c_[P2, deck(P2[:, 0], P2[:, 1])]
    C = P2[T].mean(1); T = T[:, ::-1] if np.cross(P[T[0][1]]-P[T[0][0]], P[T[0][2]]-P[T[0][0]])[2] < 0 else T
    k = np.array([c[1] > .5 and inside(c, cowl) for c in C])
    put('paint', P, T[~k], uv=uvc(P)); put('matte', P-[0, 0, 0], T[k], '#0c0d0f')

# ---- camlar, direkler, tavan ----
WINF = [(.70,.982),(.60,1.045),(.40,1.165),(.20,1.268),(.08,1.306),(-.10,1.325),(-.165,1.327),(-.165,.992)]
WINR = [(-.225,.994),(-.225,1.327),(-.45,1.318),(-.66,1.287),(-.665,1.004)]
WINQ = [(-.70,1.006),(-.695,1.279),(-.88,1.222),(-1.05,1.140),(-1.13,1.088),(-1.10,1.052),(-.98,1.022)]
TRIM = [(.86,.955),(.62,1.062),(.40,1.193),(.20,1.294),(.07,1.333),(-.12,1.350),(-.45,1.342),(-.68,1.310),(-.90,1.243),(-1.08,1.155),(-1.20,1.090),(-1.15,1.034),(-1.0,1.000),(-.6,.982),(0,.970)]
def build_gh():
    side = lambda L: [ginv(*p) for p in dens(L, .06)]
    ws = [(0,.035),(.50,.035),(.70,.05),(.665,.5),(.63,.90),(.50,.915),(0,.925)]; wsT = [(0,.004),(.60,.004),(.76,.02),(.735,.5),(.69,.945),(.50,.958),(0,.962)]
    rs = [(GL-s, v) for s, v in [(0,.05),(.45,.05),(.62,.07),(.60,.5),(.56,.88),(.45,.90),(0,.91)]]; rsT = [(GL-s, v) for s, v in [(0,.012),(.50,.012),(.69,.035),(.665,.5),(.62,.925),(.48,.945),(0,.95)]]
    sc = lambda L: dens([(s, v*GY) for s, v in L], .05)
    regs = [('matte','#0b0c0e',sc(wsT)),('matte','#0b0c0e',sc(rsT)),('matte','#0e0f11',side(TRIM)),('glass','#1c2a38',sc(ws)),('glass','#141c26',sc(rs)),('glass','#141c26',side(WINF)),('glass','#141c26',side(WINR)),('glass','#141c26',side(WINQ))]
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
        if n == 'glass' and not LOD:                # cam 4 mm içeride
            N = vnorm(P, t); put(n, P-N*.004, t, c)
        elif len(t): put(n, P, t, c)
    # tavan
    o = gh(GROW, np.ones(len(GROW))); ou = [tuple(p[:2]) for p in o]; ou += [(0., f) for f in np.linspace(ou[-1][1], ou[0][1], max(3, int(1.2/GAP)))[1:-1]]
    P2, T = tri(ou, [(x, F) for F in np.arange(-1, .3, GAP) for x in np.arange(GAP*.7, .6, GAP)]); P = np.c_[P2, roofY(P2[:, 0], P2[:, 1])]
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
    # ayna: oyundaki ayna camı (x 1.0, y 1.025, F 0.6335) gövdenin hemen arkasında kalır
    from mathutils import Matrix
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=10 if LOD else 24, v_segments=6 if LOD else 14, radius=1)
    for v in bm.verts:
        x, F, z = v.co; f = lambda a, p: math.copysign(abs(a)**p, a)
        F = max(F, -.28); v.co = Vector((.995+f(x, .72)*.108, .685+F*.105-(x*.012), 1.028+f(z, .75)*.064*(1-.12*x)))
    bm_put('paint', bm, '#ffffff')
    rbox('chrome', (1.0,.6505,1.026), (.165,.006,.095), '#8fa4b9', .002); rbox('matte', (.83,.70,.962), (.25,.07,.034), '#111214', .01)
    for F in (.03, -.70):                            # kapı kolları
        y = float(yc(F))+.018; x = surfX(F, y); rbox('paint', (x+.012, F, y), (.022,.205,.026), '#ffffff', .009, 3)
    # H rozetleri
    for front, y, k in ((True,.664,1.0),(False,.842,1.0)):
        F = surfF(0, y, front); d = 1 if front else -1; q = lambda x, z, w, h, c, o, n='chrome': rbox(n, (x, F+d*o, y+z), (w,.01,h), c, .002, 1, x != 0)
        q(0,0,.112,.084,'#101319',.006,'matte')
        for x, z, w, h in ((.053,0,.008,.084),(.026,0,.015,.058)): q(x,z,w,h,'#e6ebf0',.012)
        q(0,0,.05,.014,'#e6ebf0',.012); rbox('chrome', (0,F+d*.012,y+.040), (.112,.01,.008), '#e6ebf0', .002, 1, False); rbox('chrome', (0,F+d*.012,y-.040), (.112,.01,.008), '#e6ebf0', .002, 1, False)
    if not LOD:
        for r in range(3):                           # ızgara çıtaları
            y = .576+r*.018; xs = np.linspace(0, .36+.02*r, 12); F = np.array([surfF(x, y) for x in xs])-.018
            a = np.c_[xs, F, np.full(12, y+.003)]; b = a-[0, -.004, .006]; put('matte', np.vstack([a, b]), [t for i in range(11) for t in ((i, i+1, i+12), (i+1, i+13, i+12))], '#3a3f46', flip=True)
        for y in (.29,.33,.37,.41,.45):
            xs = np.linspace(0, .47-(y-.29)*.3, 12); F = np.array([surfF(x, y) for x in xs])-.025
            a = np.c_[xs, F, np.full(12, y+.004)]; b = a-[0, -.004, .008]; put('matte', np.vstack([a, b]), [t for i in range(11) for t in ((i, i+1, i+12), (i+1, i+13, i+12))], '#33373d', flip=True)
    x = .705; F = surfF(x, .385); cylF('chrome', (x, F-.030, .385), .044, .05, '#c9ced4'); cylF('head', (x, F-.024, .385), .034, .05, '#ffffff')
    b = -2.29; cylF('chrome', (-.52, b, .235), .036, .10, '#c4c9cf', 24, False); cylF('matte', (-.52, b-.002, .235), .029, .10, '#050506', 24, False)
    rbox('matte', (0,.045,.172), (1.62,1.86,.02), '#0b0b0c', 0, 1, False); rbox('matte', (0,1.92,.186), (1.22,.36,.02), '#0b0b0c', 0, 1, False); rbox('matte', (0,-1.90,.192), (1.36,.42,.02), '#0b0b0c', 0, 1, False); rbox('matte', (0,-.03,.185), (.94,3.9,.02), '#0b0b0c', 0, 1, False)
    # köpekbalığı yüzgeci
    def fin(c): c.y += (-.045 if c.z > 0 else 0); c.x *= (.35 if c.z > 0 else 1); 
    rbox('apil', (0,-.80,float(roofY(0,-.80))+.028), (.04,.13,.062), '#ffffff', .008, 2, False, fin)
    # cam silecekleri
    if not LOD:
        for x0, x1 in ((-.55,.02),(-.05,.52)):
            pts = []
            for i in range(9):
                t = i/8; x = x0+(x1-x0)*t; s = np.interp(abs(x), _rx[:1500], _rs[:1500]); pts.append(gh(s, .045+.035*t)*[math.copysign(1, x), 1, 1]+[0,.010,.012])
            a = np.array(pts); w = np.array([0,.009,-.004]); put('matte', np.vstack([a-w, a+w]), [t for i in range(8) for t in ((i, i+1, i+9), (i+1, i+10, i+9))], '#08090a', mirror=False)
    # sinyaller: oyunda yanıp sönen parçalar (L sol, R sağ)
    for nm, sg in (('L',-1),('R',1)):
        for a, b, y0, y1 in ((1.02,1.22,.745,.752),(SL-.965,SL-.80,.800,.822)):
            n = 6; s = np.linspace(a, b, n); lo = wall(s, np.array([float(vy(q, (lampAt(np.clip((q-.345)/.86, 0, 1), .30)[1] if a < 2 else y0))) for q in s])); hi = wall(s, np.array([float(vy(q, (lampAt(np.clip((q-.345)/.86, 0, 1), .62)[1] if a < 2 else y1))) for q in s]))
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
    n = 16 if LOD else 44; w = .1075
    lathe([(-w+.012,.232),(-w-.002,.262),(-w+.004,.300),(-w+.018,.321),(-w+.040,.329),(0,.330),(w-.040,.329),(w-.018,.321),(w-.004,.300),(w+.002,.262),(w-.012,.232)][::1], n, '#17181a', 'tyre')
    lip = '#c3c9d0'; c = '#99a2ac'; dk = '#23262a'
    lathe([(w-.020,.214),(w-.004,.217),(w+.002,.226),(w-.002,.236),(w-.014,.238)], n, lip, 'rim')
    lathe([(-w+.02,.232),(-w+.03,.215),(-.02,.205),(w-.022,.214)], n, dk, 'rim')
    if LOD: lathe([(.02,.0),(.05,.05),(.078,.212)][::1], n, c, 'rim'); return
    for k in range(5):                               # 5 çift kol, dışa açılan
        for sg in (-1, 1):
            a0 = k/5*math.tau+sg*.17; a1 = k/5*math.tau+sg*.30; q = []
            for t in np.linspace(0, 1, 7):
                r = .040+t*.180; a = a0+(a1-a0)*t; hw = .026-.007*t; x = .052+.036*t**1.4; d = np.array([math.cos(a), math.sin(a)]); m = np.array([-d[1], d[0]])
                for off, dx in ((-1,-.030),(-1,-.004),(-.62,.004),(.62,.004),(1,-.004),(1,-.030)): p = d*r+m*hw*off; q.append((x+dx, p[0], p[1]))
            T = [t for i in range(6) for j in range(5) for t in ((i*6+j, i*6+j+1, i*6+j+6), (i*6+j+1, i*6+j+7, i*6+j+6))]; P = np.array(q); T = np.array(T)
            nn = np.cross(P[T[:, 1]]-P[T[:, 0]], P[T[:, 2]]-P[T[:, 0]]); 
            if nn[4, 0] < 0: T = T[:, ::-1]
            put('rim', P, T, c, mirror=False)
    lathe([(.030,.066),(.052,.062),(.062,.040),(.066,.034),(.067,0)], 30, c, 'rim'); lathe([(.0675,.030),(.071,.027),(.072,0)], 24, '#16171a', 'rim')
    for k in range(5):
        a = (k+.5)/5*math.tau; bm = bmesh.new(); from mathutils import Matrix
        bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=.009, radius2=.008, depth=.016, matrix=Matrix.Translation((.060, .050*math.cos(a), .050*math.sin(a))) @ Matrix.Rotation(math.pi/2, 4, 'Y')); bm_put('rim', bm, '#5a6068', False)

# ---- kapı, kaput, bagaj aralıkları ve hatlar: doku çizgisi ----
def grooves():
    def rnd(p):                                       # köşeleri yumuşat (Chaikin)
        for _ in range(3): p = [p[0]]+[q for a, b in zip(p, p[1:]) for q in ((a[0]*.75+b[0]*.25, a[1]*.75+b[1]*.25), (a[0]*.25+b[0]*.75, a[1]*.25+b[1]*.75))]+[p[-1]]
        return p
    W = lambda pts, w=2.6, d=1: GROOVE.append((np.array([(14+s*PXM, 12+vv*PXM) for s, vv in [(s, float(np.clip(vy(s, y), 0, VR))*WY) for s, y in dens(rnd(pts), .02, False)]]), w, d))
    S = lambda F: float(sF(F)); g0 = lambda F: float(ysh(F))+.02
    W([(S(.93),.93),(S(.955),.75),(S(.95),.45),(S(.93),.245)]); W([(S(-.18),.97),(S(-.17),.60),(S(-.16),.245)])
    W([(S(-1.00),1.0),(S(-1.03),.84),(S(-.98),.735),(S(-.88),.55),(S(-.83),.40),(S(-.80),.245)]); W([(S(.93),.245),(S(-.80),.245)])
    W([(1.235,.775),(S(1.70),.70),(S(1.66),.60)]); W([(SL-.955,.80),(S(-1.76),.74),(S(-1.62),.60)])
    W([(SL-.50,1.03),(SL-.50,.90)]); W([(SL-.50,.72),(SL-.47,.615),(SL,.600)]); W([(0,.548),(.42,.546),(.62,.60),(.75,.645)], 2.2, .6)
    # yan alt hat
    W([(S(.90),.36),(S(.3),.335),(S(-.75),.345)], 9, .35)
    C = lambda pts, w=2.6, d=1: GROOVE.append((np.array([(14+(2.34-F)*PXM, 365+x*PXM) for x, F in dens(rnd(pts), .02, False)]), w, d))
    C([(.735,.80),(.765,1.10),(.755,1.50),(.70,1.80),(.62,1.98),(.52,2.10)]); C([(0,1.105),(.45,1.05),(.665,.935)])
    C([(.60,-1.72),(.615,-1.95),(.56,-2.12),(.50,-2.29)]); C([(0,-1.885),(.40,-1.86),(.58,-1.74)])
    r = lambda pts: GROOVE.append((np.array([(1560+(.30-F)*PXM, 725+x*PXM) for x, F in dens(pts, .02, False)]), 5, .5)); r([(.50,.16),(.535,-.3),(.52,-.86)])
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
    LOD = lod; GAP = .13 if lod else (.05 if FAST else .043); PARTS.clear(); rows(); build_wall(); build_cap(); build_gh(); build_bits(); build_wheel(); out = {}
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
bpy.context.scene['not'] = 'fc5.py ile üretildi'
exec(open(os.path.join(HERE, 'fc5_out.py'), encoding='utf8').read())
