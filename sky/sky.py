# Makas gökyüzü resimleri. Kaynak: Poly Haven, CC0 (docs/SKY.md). Çalıştırma:
#   blender -b --factory-startup -P sky/sky.py -- <2k .hdr dosyalarının klasörü>
# Her .hdr'nin üst yarısı alınır, güneş ya da ay oyundaki yönüne (applyLight) çevrilir, parlaklık sqrt(x/M) ile 8 bite sığdırılır.
# Oyundaki gölgelendirici x = M*s*s ile geri açar. Satırlar ufuktan (alt) tepeye (üst), sütunlar u = atan(x,-z)/2pi+0.5.
import bpy, sys, os, json, math
import numpy as np
src = sys.argv[sys.argv.index('--')+1]; out = os.path.dirname(os.path.abspath(__file__))
az = lambda x, z: math.atan2(x, -z)/(2*math.pi)+.5
el = lambda x, y, z: math.degrees(math.atan2(y, math.hypot(x, z)))
SUN, MOON = (-.45, .32, -.84), (.5, .42, -.75)
# ad: (dosya, hedef yön, hedef ufuk parlaklığı, en parlak değer M, doygunluk, renk ayarı). M'nin yarısından parlak yerler yumuşakça bastırılır:
# güneşin kendisini oyun çizer, resimdeki patlak leke onun üstüne binmesin
SET = {'gunduz': ('syferfontein_18d_clear', SUN, .50, 1.0, 1.35, (.94, 1, 1.06)), 'aksam': ('belfast_sunset', (-.45, .03, -.84), .17, .9, 1.25, (1.12, .97, .86)),
       'gece': ('qwantani_moonrise', MOON, .009, .07, .7, (.55, .85, 1.75)), 'kapali': ('overcast_soil', None, .34, 1.4, .9, (.97, 1, 1.04))}
info = {}
for ad, (f, yon, hedef, M, sat, renk) in SET.items():
    im = bpy.data.images.load(os.path.join(src, f+'_puresky_2k.hdr')); W, H = im.size
    a = np.array(im.pixels[:], np.float32).reshape(H, W, 4)[H//2:, :, :3]  # satır 0 = ufuk
    h = a.shape[0]; lum = a @ np.array([.2126, .7152, .0722], np.float32)
    s = lum.copy()                                   # en parlak bölgenin ağırlık merkezi
    for _ in range(12): s = (s+np.roll(s, 1, 1)+np.roll(s, -1, 1))/3
    r, c = np.unravel_index(np.argmax(s), s.shape); e0 = (r+.5)/h*90; e1 = e0
    if yon:
        a = np.roll(a, int(round(az(yon[0], yon[2])*W-c)), 1); e1 = max(1., el(*yon))
        if abs(e1-e0) > .5 and e1 > 5:               # yüksekliği yumuşakça kaydır: ufuk ve tepe yerinde kalır
            t = (np.arange(h)+.5)/h*90; q = np.interp(t, [0, e1, 90], [0, e0, 90])/90*h-.5
            i = np.clip(np.floor(q).astype(int), 0, h-2); k = np.clip(q-i, 0, 1)[:, None, None]; a = a[i]*(1-k)+a[i+1]*k
    g = (a @ np.array([.2126, .7152, .0722], np.float32))[..., None]; a = np.maximum(0, g+(a-g)*sat)*np.array(renk, np.float32)
    band = a[int(h*.03):int(h*.12)]; ufuk = np.median(band.reshape(-1, 3), 0); k = hedef/float(ufuk @ np.array([.2126, .7152, .0722]))
    a = a*k; ufuk = ufuk*k
    m = a if ad == 'gunduz' else a.max(2, keepdims=True); d = M*.5; a = a*np.where(m > d, (d+(M-d)*(1-np.exp(-(m-d)/(M-d))))/np.maximum(m, 1e-6), 1)
    enc = np.sqrt(np.clip(a/M, 0, 1))
    enc += (np.random.default_rng(1).random(enc.shape)-.5)/255
    for w, ek in ((2048, ''), (1024, '-1k')):
        b = enc if w == W else enc.reshape(h//2, 2, W//2, 2, 3).mean((1, 3)); hh, ww = b.shape[:2]
        n = bpy.data.images.new(ad+ek, ww, hh); n.pixels = np.dstack([np.clip(b, 0, 1), np.ones((hh, ww))]).astype(np.float32).ravel()
        n.filepath_raw = os.path.join(out, ad+ek+'.jpg'); n.file_format = 'JPEG'; n.save(quality=94)
    d = np.unravel_index(np.argmax((a.sum(2))), a.shape[:2])
    info[ad] = {'M': M, 'ufuk': [round(float(x), 4) for x in ufuk]}
    print('GOK', ad, 'kaynak yükseklik %.1f hedef %.1f' % (e0, e1), 'güneş u %.3f hedef %.3f' % (d[1]/W, az(yon[0], yon[2]) if yon else 0), info[ad], [os.path.getsize(os.path.join(out, ad+e+'.jpg'))//1024 for e in ('', '-1k')], 'tepe', np.round(a[-20:].mean((0, 1)), 3))
json.dump(info, open(os.path.join(out, 'sky.json'), 'w'))
