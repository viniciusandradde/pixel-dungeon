// Criaturas e quadros originais de Shattered Pixel Dungeon 4.0.3. Créditos e licença em classico/FONTE.txt.
const faunaPorMundo = [
  [
    ["Rat", "Rato marsupial", "melee", 16, 15],
    ["Snake", "Cobra de esgoto", "melee", 12, 11],
    ["Gnoll", "Gnoll explorador", "melee", 12, 15],
    ["Albino", "Rato albino", "melee", 16, 15],
    ["Slime", "Slime", "melee", 14, 12],
    ["Bee", "Abelha Dourada", "melee", 16, 16],
    ["Swarm", "Enxame de moscas", "melee", 16, 16],
    ["FetidRat", "Rato fétido", "melee", 16, 15],
    ["RotLasher", "Chicoteadora pútrida", "melee", 12, 16],
    ["RotHeart", "Coração pútrido", "fixed", 16, 16],
  ],
  [
    ["Crab", "Caranguejo de esgoto", "melee", 16, 16],
    ["Piranha", "Piranha gigante", "melee", 12, 16],
    ["HermitCrab", "Caranguejo eremita", "melee", 16, 16],
    ["CausticSlime", "Slime cáustico", "melee", 14, 12],
    ["GreatCrab", "Grande Caranguejo", "heavy", 16, 16],
    ["PhantomPiranha", "Piranha fantasma", "melee", 12, 16],
    ["Goo", "Goo", "heavy", 20, 14],
  ],
  [
    ["Thief", "Ladrão louco", "melee", 12, 13],
    ["Scorpio", "Escorpião", "ranged", 17, 17],
    ["GnollTrickster", "Gnoll trapaceiro", "ranged", 12, 15],
    ["Bandit", "Bandido Louco", "melee", 12, 13],
    ["GnollExile", "Gnoll exilado", "melee", 12, 15],
    ["GnollGuard", "Guarda gnoll", "heavy", 12, 16],
    ["GnollSapper", "Gnoll sapador", "ranged", 12, 15],
    ["GnollGeomancer", "Gnoll geomante", "ranged", 12, 16],
    ["Acidic", "Escorpião ácido", "ranged", 17, 17],
  ],
  [
    ["Skeleton", "Esqueleto", "melee", 12, 15],
    ["Guard", "Guarda da prisão", "melee", 12, 16],
    ["Wraith", "Espectro", "melee", 14, 15],
    ["DustWraith", "Espectro da poeira", "melee", 14, 15],
    ["FrostElemental", "Elemental de gelo", "melee", 12, 14],
    ["NecroSkeleton", "Esqueleto do Necromante", "melee", 12, 15],
    ["VaultFrost", "Elemental de gelo da câmara", "melee", 12, 14],
    ["VaultSkeleton", "Esqueleto anão", "melee", 12, 16],
    ["Tengu", "Tengu", "ranged", 14, 16],
  ],
  [
    ["Bat", "Morcego Vampiro", "melee", 15, 15],
    ["Spinner", "Aranha da caverna", "melee", 16, 16],
    ["CrystalWisp", "Fragmento de cristal", "ranged", 12, 14],
    ["CrystalGuardian", "Guardião de cristal", "heavy", 12, 15],
    ["CrystalSpire", "Pináculo de cristal", "fixed", 29, 40],
    ["FungalSpinner", "Aranha fúngica", "melee", 16, 16],
    ["FungalSentry", "Sentinela fúngica", "fixed", 18, 18],
    ["FungalCore", "Núcleo fúngico", "heavy", 27, 27],
  ],
  [
    ["Brute", "Gnoll Bruto", "heavy", 12, 16],
    ["FireElemental", "Elemental de fogo", "melee", 12, 14],
    ["NewbornFireElemental", "Elemental recém-invocado", "melee", 12, 14],
    ["ArmoredBrute", "Bruto encouraçado", "heavy", 12, 16],
    ["RedShaman", "Xamã vermelho", "ranged", 12, 15],
    ["VaultFire", "Elemental de fogo da câmara", "melee", 12, 14],
    ["BurningFist", "Punho flamejante", "heavy", 24, 17],
  ],
  [
    ["ShockElemental", "Elemental elétrico", "ranged", 12, 14],
    ["BlueShaman", "Xamã azul", "ranged", 12, 15],
    ["PurpleShaman", "Xamã púrpura", "ranged", 12, 15],
    ["Eye", "Olho Demoníaco", "ranged", 16, 18],
    ["ChaosElemental", "Elemental caótico", "ranged", 12, 14],
    ["VaultShock", "Elemental elétrico da câmara", "melee", 12, 14],
    ["BrightFist", "Punho brilhante", "ranged", 24, 17],
  ],
  [
    ["DM100", "DM-100", "ranged", 16, 14],
    ["DM200", "DM-200", "heavy", 21, 18],
    ["DM201", "DM-201", "heavy", 21, 18],
    ["Pylon", "Torre de energia", "fixed", 10, 20],
    ["Golem", "Golem", "heavy", 17, 19],
    ["Statue", "Estátua animada", "melee", 12, 15],
    ["Guardian", "Guardião da armadilha", "melee", 12, 15],
    ["ArmoredStatue", "Estátua encouraçada", "heavy", 12, 15],
    ["Sentry", "Sentinela rubra", "fixed", 8, 15],
    ["VaultDM100", "DM-100 modificado", "ranged", 16, 14],
    ["VaultDM200", "DM-200 modificado", "melee", 21, 18],
    ["DM300", "DM-300", "heavy", 25, 22],
  ],
  [
    ["Mimic", "Mímico", "melee", 16, 16],
    ["GoldenMimic", "Mímico dourado", "heavy", 16, 16],
    ["CrystalMimic", "Mímico de cristal", "heavy", 16, 16],
    ["EbonyMimic", "Mímico de ébano", "heavy", 16, 16],
    ["VaultRat", "Rato da câmara", "melee", 16, 15],
    ["VaultGhoul", "Ghoul da câmara", "melee", 12, 14],
    ["VaultShaman", "Xamã capturado", "ranged", 12, 15],
    ["VaultGolem", "Golem da câmara", "heavy", 17, 19],
    ["VaultBossElemental", "Elemental superior", "heavy", 31, 30],
    ["VaultSentry", "Sentinela de monitoramento", "fixed", 8, 15],
    ["VaultLaser", "Sentinela desintegradora", "fixed", 8, 15],
  ],
  [
    ["Ghoul", "Ghoul anão", "melee", 12, 14],
    ["Monk", "Monge anão", "melee", 15, 14],
    ["Senior", "Monge sênior", "melee", 15, 14],
    ["Warlock", "Anão bruxo", "ranged", 12, 15],
    ["Necromancer", "Necromante", "ranged", 16, 16],
    ["SpectralNecromancer", "Necromante espectral", "ranged", 16, 16],
    ["TormentedSpirit", "Espírito atormentado", "melee", 14, 15],
    ["DKGhoul", "Ghoul da guarda real", "melee", 12, 14],
    ["DKMonk", "Monge da guarda real", "melee", 15, 14],
    ["DKWarlock", "Bruxo da guarda real", "ranged", 12, 15],
    ["DKGolem", "Golem da guarda real", "heavy", 17, 19],
    ["DwarfKing", "Rei dos Anões", "heavy", 16, 16],
  ],
  [
    ["Succubus", "Súcubo", "melee", 12, 15],
    ["RipperDemon", "Demônio estripador", "melee", 15, 14],
    ["DemonSpawner", "Forja demoníaca", "fixed", 16, 16],
    ["Larva", "Larva divina", "melee", 12, 8],
    ["YogRipper", "Estripador de Yog", "melee", 15, 14],
    ["YogEye", "Olho de Yog", "ranged", 16, 18],
    ["YogScorpio", "Escorpião de Yog", "ranged", 17, 17],
    ["SoiledFist", "Punho de terra", "heavy", 24, 17],
    ["RottingFist", "Punho pútrido", "heavy", 24, 17],
    ["RustedFist", "Punho enferrujado", "heavy", 24, 17],
    ["DarkFist", "Punho negro", "ranged", 24, 17],
    ["YogDzewa", "Yog-Dzewa", "heavy", 20, 19],
  ],
];

const especies = new Map(faunaPorMundo.flat().map(([id,nome,perfil,w,h],indice)=>
  [id,{nome,perfil,w,h,indice}]));
const atlasFauna = new Image();
atlasFauna.src = new URL('assets/bestiario.png',document.currentScript.src);
atlasFauna.onload = () => { if(typeof draw==='function' && state)draw(); };

function prepararGuardiao(foe,indice,novo) {
  const grupo=faunaPorMundo[worldIndex()];
  const inicio=stage()-1+(state.depth<0?3:state.depth>0?6:0);
  foe.especie=grupo[(inicio+indice)%grupo.length][0];
  if(novo){
    const perfil=especies.get(foe.especie).perfil;
    foe.maxHP=5+Math.floor((stage()-1)/5)+worldIndex()+2*state.difficulty+Math.abs(state.depth)
      +(perfil==='heavy'?4:perfil==='fixed'?2:0);
  }
}
function nomeInimigo(foe){
  return foe.type==='stairs'?world().boss:especies.get(foe.especie)?.nome||world().foe;
}
function alcanceInimigo(foe){
  if(foe.type==='stairs')return 3;
  const perfil=especies.get(foe.especie)?.perfil;
  return perfil==='ranged'||perfil==='fixed'?3:1;
}
function desenharEspecie(c,foe,lado,andando){
  const ficha=especies.get(foe.especie);
  if(!atlasFauna.naturalWidth || !ficha){paintCreature(c,-lado*.5,-lado*.84,lado);return;}
  const {indice,w,h}=ficha;
  const quadro=(andando?2:0)+(reducedMotion.matches?0:Math.floor(performance.now()/(andando?90:340)+foe.x)%2);
  const x=(indice%8*4+quadro)*48+Math.floor((48-w)/2);
  const y=Math.floor(indice/8)*48+48-h;
  const escala=lado*.80/Math.max(w,h);
  c.imageSmoothingEnabled=false;
  c.drawImage(atlasFauna,x,y,w,h,-w*escala/2,-h*escala,w*escala,h*escala);
}
