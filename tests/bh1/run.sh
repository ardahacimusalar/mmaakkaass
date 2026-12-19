#!/bin/sh
# BH1 mantık testleri: index.html içindeki gerçek fonksiyonları node'da çalıştırır (tarayıcı gerekmez)
cd "$(dirname "$0")" && f=0 && for t in *.test.mjs; do node "$t" || f=1; done; exit $f
