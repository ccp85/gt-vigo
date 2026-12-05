# Casco Vello de Vigo, segunda pasada: saca de vigo_calles.json los ejes de las rúas peatonales del casco
# (coordenadas del juego) para casco.js. uso: python3 casco_hornear.py ../../vigo_calles.json salida.json
# (la salida va en "const CVD=" de fuente/casco.js)
import json, sys
RUAS = ['Rúa Real', 'Rúa Chao', 'Rúa do Funil', 'Rúa do Caracol', 'Rúa Méndez Núñez', 'Rúa Cesteiros', 'Rúa Triunfo',
        'Rúa da Palma', 'Rúa Oliva', 'Rúa do Cárcere Vello', 'Rúa San Bernardo', 'Rua da Pescadería', 'Rúa de Xuanelo',
        'Rúa dos Sombrereiros', 'Rúa San Vicente', 'Rúa Alta', 'Travesía da Esperanza', 'Rúa da Misericordia',
        'Rúa Joaquín Yáñez', 'Rúa dos Poboadores', 'Rúa da Ballesta', 'Rúa Abeleira Menéndez', 'Baixada á Fonte']
d = json.load(open(sys.argv[1]))
R = []
for n, t, segs in d:
    if n not in RUAS: continue
    for s in segs:
        P = [[round(s[i], 3), round(s[i + 1], 3)] for i in range(0, len(s), 2)]
        if all(83.0 < x < 88.0 and 14.0 < z < 18.2 for x, z in P): R.append([n, P])
json.dump({'ruas': R}, open(sys.argv[2], 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(R), sorted(set(r[0] for r in R)))
