// la chica de las palas (edit_realista.py): la persona realista en bikini y chanclas, melena suelta o coleta y a veces gafas de sol en la cabeza
function mkChica(){const R=a=>a[(Math.random()*a.length)|0];
 const g=mkPersonaR({mujer:1,ropa:'bikini',peinado:Math.random()<.55?'melena':'coleta',gafas:Math.random()<.4,
  c:{PIEL:R(PIEL_C),PELO:R([0x2a1d16,0x3a2a20,0x6b4a2a,0xc9a15a,0x8a3a22,0xe0c27a,0x15171c]),BANO:R(BANO_C),CHANCLA:R([0xff7aa8,0xf2c230,0x14a3a3,0xffffff,0x1d4fa8])}});
 const pala=mkPala();pala.position.y=.001;g.userData.brazos.children[1].userData.codo.add(pala);g.userData.pala=pala;
 g.scale.setScalar(.8);g.name='chica_palas';return g}
