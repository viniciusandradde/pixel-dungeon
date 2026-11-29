# Engenharia reversa — interfaces centrais

Snapshot: 0fbf411d7e785c4cd99e2459d5361e2c534d65f6

Extração textual de assinaturas candidatas; não é AST nem prova de comportamento. Limite de 40 linhas por classe. Revisar overloads, métodos multilinha e fluxo de chamadas.

## Bundle.java
[Origem](https://github.com/00-Evan/shattered-pixel-dungeon/blob/0fbf411d7e785c4cd99e2459d5361e2c534d65f6/SPD-classes/src/main/java/com/watabou/utils/Bundle.java)

Imports: 19

```java
public Bundle() {
public String toString() {
private Bundle( JSONObject data ) {
public boolean isNull() {
public boolean contains( String key ) {
public boolean remove( String key ){
public ArrayList<String> getKeys(){
public boolean getBoolean( String key ) {
public int getInt( String key ) {
public long getLong( String key ) {
public float getFloat( String key ) {
public String getString( String key ) {
public Class getClass( String key ) {
public Bundle getBundle( String key ) {
private Bundlable get() {
public Bundlable get( String key ) {
public <E extends Enum<E>> E getEnum( String key, Class<E> enumClass ) {
public int[] getIntArray( String key ) {
public long[] getLongArray( String key ) {
public float[] getFloatArray( String key ) {
public boolean[] getBooleanArray( String key ) {
public String[] getStringArray( String key ) {
public Class[] getClassArray( String key ) {
public Bundle[] getBundleArray(){
public Bundle[] getBundleArray( String key ){
public Collection<Bundlable> getCollection( String key ) {
public void put( String key, boolean value ) {
public void put( String key, int value ) {
public void put( String key, long value ) {
public void put( String key, float value ) {
public void put( String key, String value ) {
public void put( String key, Class value ){
public void put( String key, Bundle bundle ) {
public void put( String key, Bundlable object ) {
public void put( String key, Enum<?> value ) {
public void put( String key, int[] array ) {
public void put( String key, long[] array ) {
public void put( String key, float[] array ) {
public void put( String key, boolean[] array ) {
public void put( String key, String[] array ) {
```

## PathFinder.java
[Origem](https://github.com/00-Evan/shattered-pixel-dungeon/blob/0fbf411d7e785c4cd99e2459d5361e2c534d65f6/SPD-classes/src/main/java/com/watabou/utils/PathFinder.java)

Imports: 2

```java
public static void setMapSize( int width, int height ) {
public static Path find( int from, int to, boolean[] passable ) {
public static int getStep( int from, int to, boolean[] passable ) {
public static int getStepBack( int cur, int from, int lookahead, boolean[] passable, boolean canApproachFromPos ) {
private static boolean buildDistanceMap( int from, int to, boolean[] passable ) {
public static void buildDistanceMap( int to, boolean[] passable, int limit ) {
private static boolean buildDistanceMap( int from, boolean[] to, boolean[] passable ) {
private static int buildEscapeDistanceMap( int cur, int from, int lookAhead, boolean[] passable ) {
public static void buildDistanceMap( int to, boolean[] passable ) {
```

## Assets.java
[Origem](https://github.com/00-Evan/shattered-pixel-dungeon/blob/0fbf411d7e785c4cd99e2459d5361e2c534d65f6/core/src/main/java/com/shatteredpixel/shatteredpixeldungeon/Assets.java)

Imports: 0

```java

```

## Dungeon.java
[Origem](https://github.com/00-Evan/shattered-pixel-dungeon/blob/0fbf411d7e785c4cd99e2459d5361e2c534d65f6/core/src/main/java/com/shatteredpixel/shatteredpixeldungeon/Dungeon.java)

Imports: 74

```java
public boolean dropped(){
public void drop(){
public static void reset(){
public static void store( Bundle bundle ){
public static void restore( Bundle bundle ){
public static void initSeed(){
public static void init() {
public static boolean isChallenged( int mask ) {
public static boolean levelHasBeenGenerated(int depth, int branch){
public static Level newLevel() {
public static void resetLevel() {
public static long seedCurDepth(){
public static long seedForDepth(int depth, int branch){
public static boolean shopOnLevel() {
public static boolean bossLevel() {
public static boolean bossLevel( int depth ) {
public static int scalingDepth(){
public static boolean interfloorTeleportAllowed(){
public static void switchLevel( final Level level, int pos ) {
public static void dropToChasm( Item item ) {
public static boolean posNeeded() {
public static boolean souNeeded() {
public static boolean asNeeded() {
public static boolean enchStoneNeeded(){
public static boolean intStoneNeeded(){
public static boolean trinketCataNeeded(){
public static boolean labRoomNeeded(){
public static void saveGame( int save ) {
public static void deleteGame( int save, boolean deleteLevels ) {
public static void preview( GamesInProgress.Info info, Bundle bundle ) {
public static void fail( Object cause ) {
public static void win( Object cause ) {
public static void updateLevelExplored(){
public static void observe(){
public static void observe( int dist ) {
private static void setupPassable(){
public static boolean[] findPassable(Char ch, boolean[] pass, boolean[] vis, boolean chars){
public static boolean[] findPassable(Char ch, boolean[] pass, boolean[] vis, boolean chars, boolean considerLarge){
public static PathFinder.Path findPath(Char ch, int to, boolean[] pass, boolean[] vis, boolean chars) {
public static int findStep(Char ch, int to, boolean[] pass, boolean[] visible, boolean chars ) {
```

## ShatteredPixelDungeon.java
[Origem](https://github.com/00-Evan/shattered-pixel-dungeon/blob/0fbf411d7e785c4cd99e2459d5361e2c534d65f6/core/src/main/java/com/shatteredpixel/shatteredpixeldungeon/ShatteredPixelDungeon.java)

Imports: 9

```java
public ShatteredPixelDungeon( PlatformSupport platform ) {
public void create() {
public void finish() {
public static void switchNoFade(Class<? extends PixelScene> c){
public static void switchNoFade(Class<? extends PixelScene> c, SceneChangeCallback callback) {
public static void seamlessResetScene(SceneChangeCallback callback) {
public static void seamlessResetScene(){
protected void switchScene() {
public void resize( int width, int height ) {
public void destroy(){
public void updateDisplaySize(){
public static void updateSystemUI() {
```

## Actor.java
[Origem](https://github.com/00-Evan/shattered-pixel-dungeon/blob/0fbf411d7e785c4cd99e2459d5361e2c534d65f6/core/src/main/java/com/shatteredpixel/shatteredpixeldungeon/actors/Actor.java)

Imports: 11

```java
public int actPriority(){
protected void spendConstant( float time ){
protected void spend( float time ) {
public void spendToWhole(){
protected void postpone( float time ) {
public float cooldown() {
public void clearTime() {
public void timeToNow() {
public void fixTime(float decrement){
protected void diactivate() {
protected void onAdd() {}
protected void onRemove() {}
public void storeInBundle( Bundle bundle ) {
public void restoreFromBundle( Bundle bundle ) {
public int id() {
public static float now(){
public static synchronized void clear() {
public static synchronized void fixTime() {
public static void init() {
public static void storeNextID( Bundle bundle){
public static void restoreNextID( Bundle bundle){
public static void resetNextID(){
public void cancelNext(){
public static boolean processing(){
public static int curActorPriority() {
public static void process() {
public static void add( Actor actor ) {
public static void addDelayed( Actor actor, float delay ) {
private static synchronized void add( Actor actor, float time ) {
public static synchronized void remove( Actor actor ) {
public static void delayChar( Char ch, float time ){
public static synchronized Char findChar( int pos ) {
public static synchronized Actor findById( int id ) {
public static synchronized HashSet<Actor> all() {
public static synchronized HashSet<Char> chars() { return new HashSet<>(chars); }
```

## Char.java
[Origem](https://github.com/00-Evan/shattered-pixel-dungeon/blob/0fbf411d7e785c4cd99e2459d5361e2c534d65f6/core/src/main/java/com/shatteredpixel/shatteredpixeldungeon/actors/Char.java)

Imports: 140

```java
protected boolean act() {
protected void throwItems(){
public String name(){
public boolean canInteract(Char c){
public boolean interact(Char c){
protected boolean moveSprite( int from, int to ) {
public void hitSound( float pitch ){
public boolean blockSound( float pitch ) {
public void storeInBundle( Bundle bundle ) {
public void restoreFromBundle( Bundle bundle ) {
public boolean attack( Char enemy, float dmgMulti, float dmgBonus, float accMulti ) {
public static boolean hit( Char attacker, Char defender, float accMulti, boolean magic ) {
public int attackSkill( Char target ) {
public int defenseSkill( Char enemy ) {
public String defenseVerb() {
public int drRoll() {
public int damageRoll() {
public int attackProc( Char enemy, int damage ) {
public int defenseProc( Char enemy, int damage ) {
public int glyphLevel(Class<? extends Armor.Glyph> cls){
public float speed() {
public boolean canSurpriseAttack(){
public int shielding(){
public int incomingDOT(){
public void damage( int dmg, Object src ) {
public void destroy() {
public void die( Object src ) {
public boolean isAlive() {
public boolean isActive() {
protected void spendConstant(float time) {
protected void spend( float time ) {
public synchronized LinkedHashSet<Buff> buffs() {
public synchronized <T extends Buff> HashSet<T> buffs( Class<T> c ) {
public synchronized  <T extends Buff> T buff( Class<T> c ) {
public synchronized boolean isCharmedBy( Char ch ) {
public synchronized boolean add( Buff buff ) {
public synchronized boolean remove( Buff buff ) {
public synchronized void remove( Class<? extends Buff> buffClass ) {
protected synchronized void onRemove() {
public synchronized void updateSpriteState() {
```

## Belongings.java
[Origem](https://github.com/00-Evan/shattered-pixel-dungeon/blob/0fbf411d7e785c4cd99e2459d5361e2c534d65f6/core/src/main/java/com/shatteredpixel/shatteredpixeldungeon/actors/hero/Belongings.java)

Imports: 24

```java
public int capacity(){
public Belongings( Hero owner ) {
public KindOfWeapon attackingWeapon(){
public void lostInventory( boolean val ){
public boolean lostInventory(){
public KindOfWeapon weapon(){
public Armor armor(){
public Artifact artifact(){
public KindofMisc misc(){
public Ring ring(){
public KindOfWeapon secondWep(){
public void storeInBundle( Bundle bundle ) {
public void restoreFromBundle( Bundle bundle ) {
public void clear(){
public static void preview( GamesInProgress.Info info, Bundle bundle ) {
public ArrayList<Bag> getBags(){
public boolean contains( Item contains ){
public Item getSimilar( Item similar ){
public ArrayList<Item> getAllSimilar( Item similar ){
public void identify() {
public void observe() {
public void uncurseEquipped() {
public Item randomUnequipped() {
public int charge( float charge ) {
public Iterator<Item> iterator() {
public boolean hasNext() {
public Item next() {
public void remove() {
```

## Hero.java
[Origem](https://github.com/00-Evan/shattered-pixel-dungeon/blob/0fbf411d7e785c4cd99e2459d5361e2c534d65f6/core/src/main/java/com/shatteredpixel/shatteredpixeldungeon/actors/hero/Hero.java)

Imports: 171

```java
public Hero() {
public void updateHT( boolean boostHP ){
public int STR() {
public void storeInBundle( Bundle bundle ) {
public void restoreFromBundle( Bundle bundle ) {
public static void preview( GamesInProgress.Info info, Bundle bundle ) {
public boolean hasTalent( Talent talent ){
public int pointsInTalent( Talent talent ){
public void upgradeTalent( Talent talent ){
public int talentPointsSpent(int tier){
public int talentPointsAvailable(int tier){
public int bonusTalentPoints(int tier){
public String className() {
public String name(){
public void hitSound(float pitch) {
public boolean blockSound(float pitch) {
public void live() {
public int tier() {
public boolean shoot( Char enemy, MissileWeapon wep ) {
public boolean attack(Char enemy, float dmgMulti, float dmgBonus, float accMulti) {
public int attackSkill( Char target ) {
public int defenseSkill( Char enemy ) {
public String defenseVerb() {
public int drRoll() {
public int damageRoll() {
public static int heroDamageIntRange(int min, int max ){
public float speed() {
public boolean canSurpriseAttack(){
public boolean canAttack(Char enemy){
public float attackDelay() {
public void spend( float time ) {
public void spendConstant(float time) {
public void spendAndNextConstant(float time ) {
public void spendAndNext( float time ) {
public boolean act() {
public void busy() {
private void ready() {
public void call() {
protected void onSelect(int index) {
public void onBackPressed() {
```

## Mob.java
[Origem](https://github.com/00-Evan/shattered-pixel-dungeon/blob/0fbf411d7e785c4cd99e2459d5361e2c534d65f6/core/src/main/java/com/shatteredpixel/shatteredpixeldungeon/actors/mobs/Mob.java)

Imports: 85

```java
protected void onAdd(){
public void storeInBundle( Bundle bundle ) {
public void restoreFromBundle( Bundle bundle ) {
public void restoreEnemy(){
public CharSprite sprite() {
protected boolean act() {
protected void processSwarmIntel( boolean enemyInFOV ){
public int swarmAlertRange(){
public void fixTime(float decrement) {
protected Char chooseEnemy() {
public boolean add( Buff buff ) {
public boolean remove( Buff buff ) {
protected boolean canAttack( Char enemy ) {
private boolean cellIsPathable( int cell ){
protected boolean getCloser( int target ) {
protected boolean getFurther( int target ) {
public void move(int step, boolean travelling) {
protected void updateValues(float progress) {
protected void onComplete() {
public void updateSpriteState() {
public float attackDelay() {
protected boolean doAttack( Char enemy ) {
public void onAttackComplete() {
public int defenseSkill( Char enemy ) {
public int defenseProc( Char enemy, int damage ) {
public float speed() {
public final boolean surprisedBy( Char enemy ){
public boolean surprisedBy( Char enemy, boolean attacking ){
public boolean heroShouldInteract(){
public void aggro( Char ch ) {
public void clearEnemy(){
public boolean isTargeting( Char ch){
public void damage( int dmg, Object src ) {
public void destroy() {
public void die( Object cause ) {
public float lootChance(){
public void rollToDropLoot(){
public Item createLoot() {
public float spawningWeight(){
public boolean reset() {
```

## Item.java
[Origem](https://github.com/00-Evan/shattered-pixel-dungeon/blob/0fbf411d7e785c4cd99e2459d5361e2c534d65f6/core/src/main/java/com/shatteredpixel/shatteredpixeldungeon/items/Item.java)

Imports: 35

```java
public static final Comparator<Item> itemComparator = new Comparator<Item>() {
public int compare( Item lhs, Item rhs ) {
public ArrayList<String> actions( Hero hero ) {
public String actionName(String action, Hero hero){
public final boolean doPickUp( Hero hero ) {
public boolean doPickUp(Hero hero, int pos) {
public void doDrop( Hero hero ) {
public void reset(){
public boolean keptThroughLostInventory(){
public void doThrow( Hero hero ) {
public void execute( Hero hero, String action ) {
public String defaultAction(){
public void execute( Hero hero ) {
protected void onThrow( int cell ) {
public Item merge( Item other ){
public boolean collect( Bag container ) {
protected boolean act() {
public final boolean collect() {
public Item split( int amount ){
public Item duplicate(){
public final Item detach( Bag container ) {
public final Item detachAll( Bag container ) {
public boolean isSimilar( Item item ) {
protected void onDetach(){}
public final int trueLevel(){
public int level(){
public int buffedLvl(){
public Item level( int value ){
public Item upgrade() {
public Item degrade() {
public int visiblyUpgraded() {
public int buffedVisiblyUpgraded() {
public boolean visiblyCursed() {
public boolean isUpgradable() {
public boolean isIdentified() {
public boolean isEquipped( Hero hero ) {
public final Item identify(){
public Item identify( boolean byHero ) {
public void onHeroGainExp( float levelPercent, Hero hero ){
public static void evoke( Hero hero ) {
```

## Level.java
[Origem](https://github.com/00-Evan/shattered-pixel-dungeon/blob/0fbf411d7e785c4cd99e2459d5361e2c534d65f6/core/src/main/java/com/shatteredpixel/shatteredpixeldungeon/levels/Level.java)

Imports: 99

```java
public String title(){
public String desc() {
public void create() {
public void setSize(int w, int h){
public void reset() {
public void playLevelMusic(){
public void restoreFromBundle( Bundle bundle ) {
public void storeInBundle( Bundle bundle ) {
public int tunnelTile() {
public int width() {
public int height() {
public int length() {
public String tilesTex() {
public String waterTex() {
public Mob createMob() {
public void rollForChampion(Mob m){
public int entrance(){
public int exit(){
public LevelTransition getTransition(LevelTransition.Type type){
public LevelTransition getTransition(int cell){
public boolean activateTransition(Hero hero, LevelTransition transition){
public static void beforeTransition(){
public void seal(){
public void unseal(){
public ArrayList<Item> getItemsToPreserveFromSealedResurrect(){
public Group addVisuals() {
public Group addWallVisuals(){
public int mobLimit() {
public int mobCount(){
public Mob findMob( int pos ){
public Actor addRespawner() {
public float respawnCooldown(){
public boolean spawnMob(int disLimit){
public int randomRespawnCell( Char ch ) {
public int randomDestination( Char ch ) {
public void addItemToSpawn( Item item ) {
public Item findPrizeItem(){ return findPrizeItem(null); }
public Item findPrizeItem(Class<?extends Item> match){
public void buildFlagMaps() {
public void updateOpenSpace(int cell){
```

## RegularLevel.java
[Origem](https://github.com/00-Evan/shattered-pixel-dungeon/blob/0fbf411d7e785c4cd99e2459d5361e2c534d65f6/core/src/main/java/com/shatteredpixel/shatteredpixeldungeon/levels/RegularLevel.java)

Imports: 70

```java
protected boolean build() {
protected ArrayList<Room> initRooms() {
protected int standardRooms(boolean forceMax){
protected int specialRooms(boolean forceMax){
protected Builder builder(){
protected int nTraps() {
protected Class<?>[] trapClasses(){
protected float[] trapChances() {
public int mobLimit() {
protected void createMobs() {
public int randomRespawnCell( Char ch ) {
public int randomDestination( Char ch ) {
protected void createItems() {
public ArrayList<Room> rooms() {
protected Room randomRoom( Class<?extends Room> type ) {
public Room room (Class<?extends Room> type){
public Room room( int pos ) {
protected int randomDropCell(){
protected int randomDropCell( Class<?extends Room> roomType ) {
public int fallCell( boolean fallIntoPit ) {
public float levelExplorePercent( int depth ) {
public void storeInBundle( Bundle bundle ) {
public void restoreFromBundle( Bundle bundle ) {
```

## GameScene.java
[Origem](https://github.com/00-Evan/shattered-pixel-dungeon/blob/0fbf411d7e785c4cd99e2459d5361e2c534d65f6/core/src/main/java/com/shatteredpixel/shatteredpixeldungeon/scenes/GameScene.java)

Imports: 131

```java
public void create() {
public void call() {
public void destroy() {
public static void endActorThread(){
public boolean waitForActorThread(int msToWait, boolean interrupt){
public synchronized void onPause() {
public synchronized void update() {
public void run() {
public synchronized Gizmo erase (Gizmo g) {
public static void layoutTags() {
protected void onBackPressed() {
public void addCustomTile( CustomTilemap visual){
public void addCustomTerrain(CustomTilemap visual){
public void addCustomWall( CustomTilemap visual){
private void addHeapSprite( Heap heap ) {
private void addDiscardedSprite( Heap heap ) {
private void addBlobSprite( final Blob gas ) {
private synchronized void addMobSprite( Mob mob ) {
public static void sortMobSprites(){
public int compare(Object a, Object b) {
private synchronized void prompt( String text ) {
protected void onClose() {
private void showBanner( Banner banner ) {
public static void add( Blob gas ) {
public static void add( Heap heap ) {
public static void discard( Heap heap ) {
public static void add( Mob mob ) {
public static void addSprite( Mob mob ) {
public static void add( Mob mob, float delay ) {
public static void add( EmoIcon icon ) {
public static void add( CharHealthIndicator indicator ){
public static void add( CustomTilemap t, boolean wall ){
public static void effect( Visual effect ) {
public static void effectOverFog( Visual effect ) {
public static CheckedCell checkedCell( int pos, int source ){
public static TargetedCell targetedCell(int pos, int color, float delay){
public static TargetedCell targetedCell(int pos, float delay){
public static Ripple ripple( int pos ) {
public static synchronized SpellSprite spellSprite() {
public static synchronized Emitter emitter() {
```

## CharSprite.java
[Origem](https://github.com/00-Evan/shattered-pixel-dungeon/blob/0fbf411d7e785c4cd99e2459d5361e2c534d65f6/core/src/main/java/com/shatteredpixel/shatteredpixeldungeon/sprites/CharSprite.java)

Imports: 37

```java
public CharSprite() {
public void play(Animation anim) {
public void link( Char ch ) {
public void destroy() {
public void linkVisuals( Char ch ){
public PointF worldToCamera( int cell ) {
public void place( int cell ) {
public void showStatus( int color, String text, Object... args ) {
public void showStatusWithIcon( int color, String text, int icon, Object... args ) {
public void idle() {
public void move( int from, int to ) {
public static void setMoveInterval( float interval){
public PointF destinationCenter(){
public void interruptMotion() {
public void attack( int cell ) {
public synchronized void attack( int cell, Callback callback ) {
public void operate( int cell ) {
public synchronized void operate( int cell, Callback callback ) {
public void zap( int cell ) {
public synchronized void zap( int cell, Callback callback ) {
public void turnTo( int from, int to ) {
public void jump( int from, int to, Callback callback ) {
public void jump( int from, int to, float height, float duration,  Callback callback ) {
public void die() {
public Emitter emitter() {
public Emitter centerEmitter() {
public Emitter bottomEmitter() {
public void burst( final int color, int n ) {
public void bloodBurstA( PointF from, int damage ) {
public int blood() {
public void flash() {
public void add( State state ) {
public void aura( int color, int nRays ){
protected synchronized void processStateAddition( State state ) {
public void remove( State state ) {
public void clearAura(){
protected synchronized void processStateRemoval( State state ) {
public void update() {
public void resetColor() {
public void showSleep() {
```