// figura de Papá Noel o del Rey Mago (edit_realista.py): la persona realista con su traje (abrigo con ribete y cinturón y gorro; túnica, capa y corona o turbante)
// mira hacia +x; userData.br/pi = brazos y piernas articulados (como antes)
function figNav(spec){const t=spec.t,cap=spec.col&&spec.col[0],BOT={ZAP:0x16171c,SUELA:0x0e0e10,FRANJA:0x16171c,CORDON:0x16171c,PANT2:0x16171c},A=(a,b)=>Object.assign({},a,b);
 const O={sleigh:{c:A(BOT,{ROPA:0xc21f2a,ROPA2:0xf6f4ee,PANT:0xc21f2a,PIEL:0xf0c8a8,PELO:0xf2f2ee}),barba:0xf6f4ee,barbaL:1,gorro:'noel',tunica:0xc21f2a,tunicaL:.36,ribete:0xf6f4ee,cinto:1,mangas:1},
  aurum:{c:A(BOT,{ROPA:0x8e1a2a,ROPA2:0xd9a32a,PANT:0x8e1a2a,PIEL:0xf0c8a8,PELO:0xf2f2ee}),peinado:'melena',barba:0xf2f2ee,barbaL:1,tunica:0x8e1a2a,capa:cap||0xd9a32a,ribete:0xf5c84a,gorro:'corona',gema:0xd51f1f,mangas:1},
  mirra:{c:A(BOT,{ROPA:0x2a4fa8,ROPA2:0xdfe3ea,PANT:0x2a4fa8,PIEL:0xe8bf9a,PELO:0x8a4a22}),barba:0x8a4a22,tunica:0x2a4fa8,capa:cap||0x9fb6e8,ribete:0xf5c84a,gorro:'corona',gema:0x3f7fff,forro:0x1b2a4a,mangas:1},
  esmeralda:{c:A(BOT,{ROPA:0x6a2a8a,ROPA2:0xf5c84a,PANT:0x6a2a8a,PIEL:0x5a3a28,PELO:0x1a1a1a}),barba:0x1a1a1a,tunica:0x6a2a8a,capa:cap||0x0f8a4f,ribete:0xf5c84a,gorro:'turbante',gema:0x2fe07a,mangas:1}};
 const p=mkPersonaR(O[t]||O.sleigh);p.userData.br=p.userData.brazos.children;p.userData.pi=p.userData.piernas.children;return p}
