# gltfpack -kn deja la malla en un hijo sin nombre: se sube al nodo con nombre (como en las otras zonas)
import json,struct,sys
g=open(sys.argv[1],'rb').read();jl=struct.unpack('<I',g[12:16])[0];J=json.loads(g[20:20+jl]);rest=g[20+jl:]
for n in J['nodes']:
    if n.get('name') and n.get('children') and len(n['children'])==1:
        c=J['nodes'][n['children'][0]]
        if 'mesh' in c and not any(k in n for k in ('translation','rotation','scale','matrix')):
            for k in ('mesh','translation','rotation','scale'):
                if k in c: n[k]=c.pop(k)
            del n['children']
            J['meshes'][n['mesh']]['name']=n['name']
js=json.dumps(J,separators=(',',':')).encode()
while len(js)%4: js+=b' '
out=b'glTF'+(2).to_bytes(4,'little')+(12+8+len(js)+len(rest)).to_bytes(4,'little')+len(js).to_bytes(4,'little')+b'JSON'+js+rest
open(sys.argv[2],'wb').write(out)
print([(n.get('name'),n.get('mesh'),n.get('scale')) for n in J['nodes'] if n.get('name')])
