import type { EngineModId, Language, PigmentType, SkillRarity } from './types';

type Dict = Record<string, string>;

const EN: Dict = {
  // General & Title
  kicker: 'A Tech-ieval Slingshot Roguelike',
  tagline: 'Dual-hero billiard physics, volatile pigments & game-breaking synergies. Alternate Harv & Ais every turn and collide them for Resonance Combos!',
  cogsLabel: 'Aether-Cogs',
  sfxOn: 'SFX On',
  sfxMuted: 'Muted',
  settings: 'Settings',
  close: 'Close',
  back: 'Back',
  skip: 'Skip',
  next: 'Next',
  continue: 'Continue',
  launchRun: 'LAUNCH EXPEDITION',
  tutorialBtn: 'TUTORIAL: PROVING GROUNDS',
  tutorialDoneTag: 'COMPLETED',
  tutorialNewTag: 'PLAY FIRST!',
  forgePaletteBtn: 'THE FORGE & PALETTE',
  storyPrologueBtn: 'Story Prologue',
  harvTitle: 'Harv — Piston Paladin',
  harvCardDesc: 'Heavy Iron-Steed, velocity knockback & Scorched Exhaust. Hit Ais to billiard-launch her at 1.4× with a shockwave!',
  aisTitle: 'Ais — Chromamancer',
  aisCardDesc: 'High-speed ricochets & Volatile Pigments. Hit Harv to coat his tires in paint & surge his momentum!',
  engineLabel: 'Engine',
  startPigmentLabel: 'Start Pigment',
  unlockedAsc: 'Unlocked: Ascension 0–{max} • Victories: {wins}',

  // Settings Modal
  settingsTitle: 'RUNE-SLATE SETTINGS',
  languageLabel: 'Language / Taal',
  languageDesc: 'Choose interface, story, and tutorial language.',
  audioLabel: 'Synthesized Audio (SFX)',
  audioDesc: 'Engine revs, pigment splashes, and combo chimes.',
  storyToggleLabel: 'Story & Boss Banter',
  storyToggleDesc: 'Show narrative cut-ins before biomes and bosses.',
  on: 'ON',
  off: 'OFF',
  replayTutorial: 'Launch Interactive Tutorial',
  replayPrologue: 'Read Opening Chronicle',

  // Forge & Palette
  forgeTitle: 'FORGE & PALETTE',
  tabForge: 'Harv’s Forge',
  tabPalette: 'Ais’s Palette',
  permUpgrades: 'Permanent Upgrades',
  harvEngineMods: 'Harv’s Iron-Steed Engine Mods',
  aisPigments: 'Ais’s Volatile Pigments',
  legendaryRelics: 'Unlockable Legendary Relics',
  maxed: 'MAXED',
  equipped: 'EQUIPPED',
  equip: 'EQUIP',
  startBadge: 'START',
  setStart: 'SET START',
  inPool: 'IN POOL',

  // Battle HUD
  relayBadge: 'RELAY +25%',
  restingBadge: 'NEXT TURN',
  harvShort: 'Heavy • Exhaust Trail',
  harvTires: 'Tires: {pigment}!',
  leadPickHint: 'Turn 1: Pick Harv or Ais • Drag to aim',
  mandatoryHint: '{hero}’s turn! Drag to aim • Tap foe to inspect',
  chaosMotion: 'CHAOS IN MOTION...',
  enemyTurn: 'ENEMY TURN...',
  stageCleared: 'STAGE CLEARED!',
  resonanceCanvas: 'RESONANCE COMBO',
  activeBuild: 'ACTIVE BUILD',
  noSkillsYet: 'No skills drafted yet! Clear this arena to draft your first synergy.',
  retreatTitle: 'Retreat to Title (Keep Cogs)',
  nextIntent: 'Next Intent:',
  armorLabel: 'Armor',

  // Draft
  bossSpoils: 'BOSS SPOILS',
  encounterSpoils: 'ENCOUNTER SPOILS',
  draftHeading: 'Draft 1 of 3 Relics',
  draftSub: 'Party HP: ❤ {hp}/{maxHp} • Stack synergies to break the game!',
  rerollDraft: 'Reroll Draft ({left} left)',

  // Victory / Defeat
  victoryKicker: 'THE IRON CROWN FALLS',
  defeatKicker: 'IRON-STEED STALLED',
  victoryTitle: 'VICTORY!',
  defeatTitle: 'DEFEATED',
  victorySub: 'Harv & Ais shattered The Sovereign Engine on Ascension {asc}!',
  defeatSub: 'Stopped at {stage} ({title}). {reason}',
  ledgerTitle: 'Expedition Ledger',
  stageReached: 'Stage Reached',
  ascTier: 'Ascension Tier',
  nextAscUnlocked: '(Next Ascension Unlocked!)',
  skillsDrafted: 'Skills Drafted',
  cogsBanked: 'Aether-Cogs Banked This Run: +{run} ⚙ (Total: {total} ⚙)',
  rideAgain: 'RIDE AGAIN',
  visitForge: 'VISIT FORGE & PALETTE',
  returnTitle: 'Return to Title',

  // Tutorial
  tutTitle: 'PROVING GROUNDS',
  tutExit: 'Exit Tutorial',
  tutCompleteTitle: 'TRAINING COMPLETE!',
  tutCompleteDesc: 'You mastered slingshot bounces, mandatory hero handoffs, Volatile Pigments, and Resonance Combos!',
  tutReward: '+30 Aether-Cogs awarded to your Forge pouch!',
  tutStartReal: 'START REAL EXPEDITION',
  tutStep1Title: 'STEP 1/4 — HARV & SLINGSHOT AIM',
  tutStep1Desc: 'Drag BACK anywhere in the arena to aim Harv’s dotted bounce line at the Training Knight and release! Notice his fiery Scorched Exhaust trail.',
  tutStep2Title: 'STEP 2/4 — MANDATORY SWITCH & AIS’S PIGMENTS',
  tutStep2Desc: 'Heroes MUST alternate every turn—now it’s Ais’s turn! Pick a Pigment below (try Crimson or Cobalt) and launch Ais into an enemy to coat it.',
  tutStep3Title: 'STEP 3/4 — RESONANCE COMBO!',
  tutStep3Desc: 'It’s Harv’s turn again! Aim Harv directly INTO Ais (watch for the golden ⚡ RESONANCE COMBO ring!) to billiard-launch her at 1.4× speed with a shockwave!',
  tutStep4Title: 'STEP 4/4 — INSPECT TELEGRAPHS & FINISH',
  tutStep4Desc: 'Tap any enemy to inspect its red danger telegraph, then wipe out the remaining dummies to graduate from the Proving Grounds!',
  tutLockedToast: 'Mandatory Switch! {hero} acts this turn.',
  relayFloat: 'RELAY BOOST!',

  // Banners
  arenaCleared: 'ARENA CLEARED!',
  underPar: 'Under Par ({turns}/{par} turns) • +{cogs} ⚙',
  cogsEarned: '+{cogs} Aether-Cogs',
  phase2Title: 'PHASE 2: OVERCLOCKED CORE!',
  phase2Sub: 'The Sovereign Engine redlines its V-16 Boiler!',

  // World Map, Exit Gates, Events, Rest, Vault
  mapBtn: 'Map',
  worldMapTitle: 'EXPEDITION WORLD MAP',
  actLabel: 'ACT {num}',
  mapLegend: 'Bounce into an open Exit Gate after each encounter to choose your route!',
  mapCurrent: 'YOU ARE HERE',
  mapNextAct: 'ENTER ACT {num}',
  mapClose: 'Back to Arena',
  exitBannerTitle: 'EXIT GATES OPEN!',
  exitBannerSub: 'Slingshot & bounce into your chosen World Map gate! Grab bonus ⚙ on the way!',
  exitPhaseHint: 'Bounce into a glowing TOP EXIT GATE to travel!',
  exitRetryHint: 'Missed the gate! Drag to shoot again!',
  eliteBannerTag: 'ELITE ENCOUNTER • 2× COGS & RARE SPOILS',

  // Events
  eventKicker: 'ROADSIDE ENCOUNTER',
  eventContinue: 'Continue to Exit Gates',
  eventNeedCogs: 'Need {cost} ⚙',
  eventCoolantRes: 'Your boiler purrs! +10 Max HP and restored {heal} HP.',
  eventDipRes: 'Volatile paint surges through Harv’s treads! Gained {skill} (took 12 HP burn).',
  eventCogsRes: 'Nice haul! Banked +{cogs} Aether-Cogs.',
  eventDupRes: 'Wax-sealed! Upgraded {skill} to Lv {lvl}!',
  eventDupEmptyRes: 'No skills to duplicate yet—the clerk hands you a free Relic instead: {skill}!',
  eventPassRes: 'Stamped & certified! +22 Shield for your next battle & +1 Draft Reroll.',
  eventHealRes: 'Patched up and gleaming! Restored {heal} HP.',
  eventFullHealRes: 'The shrine hums with warm light! Party HP restored to 100%!',

  // Repair Pit (Rest)
  restKicker: 'ROADSIDE REPAIR PIT',
  restTitle: 'Take a Breather',
  restDesc: 'Smoke curls from Harv’s exhaust while Ais mixes fresh pigments beside the fire. Choose one camp action:',
  restHealTitle: 'Tune & Repair',
  restHealDesc: 'Restore 50% of Max Party HP (+{heal} HP).',
  restUpgradeTitle: 'Overclock a Relic',
  restUpgradeDesc: 'Upgrade 1 random owned Skill (+1 stack), or gain a new Skill if none owned.',
  restScavengeTitle: 'Scavenge the Turnpike',

  // Aether Vault (Treasure)
  vaultKicker: 'AETHER VAULT',
  vaultTitle: 'Guild Cache Unlocked!',
  vaultDesc: 'You pry open a wax-sealed strongbox overflowing with Aether-Cogs and a Rare Relic!',
  vaultClaim: 'Claim Relic Draft',

  // Mid-run save / continue / abandon & full reset
  continueRunBtn: 'CONTINUE EXPEDITION',
  continueRunMeta: 'Act {act} • ❤ {hp}/{maxHp} • {skills} Relics • A{asc}',
  abandonRunBtn: 'Abandon',
  abandonConfirmBtn: 'Confirm Abandon?',
  saveAndTitle: 'Save & Return to Title',
  abandonRunFull: 'Abandon Current Run',
  dangerZone: 'Danger Zone',
  resetProgressBtn: 'Reset All Progress',
  resetProgressDesc: 'Permanently erase all Cogs, Upgrades, Ascensions, Story Cycles & Active Run.',
  resetConfirmBtn: 'TAP AGAIN TO ERASE EVERYTHING!',

  // Story Cycles, Secrets & New Biomes
  cycleBadge: 'Chronicle Cycle {cycle} • Secret Bosses: {secrets}/4',
  chromaticKeyBadge: '🔑 Chromatic Key',
  secretClearedTitle: 'SECRET BOSS VANQUISHED!',
  secretClearedSub: '🔑 Chromatic Key claimed! +{cogs} ⚙ & Legendary Spoils!',
  archivistPhase2Title: 'PHASE 2: UNBOUND CHRONOMANCY!',
  archivistPhase2Sub: 'The Eternal Archivist tears open the margins of time!',
  secretActLabel: 'SECRET ACT IV',
  enterSecretAct: '🌌 BREACH SECRET ACT IV',
  trueVictoryTitle: 'TRUE VICTORY!',
  trueVictoryKicker: 'THE ETERNAL LOOP IS BROKEN',

  // Highway to Hell & Achievements
  realmModeBtn: '⚔ REALM CAMPAIGN',
  hellModeBtn: '🔥 HIGHWAY TO HELL',
  hellAct4Ready: 'Act IV: The Devil Ready!',
  hellAct4Locked: 'Beat Hell Acts I–III to unlock Act IV',
  hellActLabel: 'HELL ACT {num}',
  hellAct4Label: '😈 HELL ACT IV',
  enterHellAct4: '😈 ENTER THRONE OF BRIMSTONE',
  devilPhase2Title: 'PHASE 2: APOCALYPSE OVERDRIVE!',
  devilPhase2Sub: 'Lord Brimstone redlines his Infernal Chopper!',
  finalEndingKicker: 'TRUE & FINAL ENDING',
  finalEndingTitle: 'DEVIL DEFEATED!',
  achBtn: 'Achievements',
  achScreenTitle: 'ACHIEVEMENTS & UNLOCK HINTS',
  achStorySection: 'Story Progression Achievements',
  achTrickSection: 'Trick & Mastery Achievements',
  achUnlockedBadge: 'UNLOCKED',
  achLockedBadge: 'LOCKED',
  achHintPrefix: 'Hint:',
  achUnlocksPrefix: 'Unlocks Shop Relic:',
  achUnlockedBanner: 'ACHIEVEMENT UNLOCKED',
  achUnlockedSub: 'New Relic now purchasable in Forge & Palette!',
  shopLockedByAch: 'Complete Achievement to unlock:',
  viewAchHintsBtn: '🏆 View Achievement Hints',

  // Dual currencies, Pure Unlocks, Mid-run Shop, Stage Clear Summary, Resonance Charge
  goldLabel: 'Gold Crowns',
  forgeSubtitle: 'All unlocks—zero stat grinding! Spend Aether-Cogs (⚙) to expand your arsenal.',
  forgeRelicsSection: 'Forge Blueprint Relics (Unlock for Runs)',
  achRelicsSection: 'Achievement-Gated Relics',
  exitSecretHintSub: 'Wait... is that a flickering rift on the side wall?! Bounce into a gate!',
  chromaticKeyToast: 'Chromatic Key claimed! Secret Act IV will open after Act III!',
  stageClearHeading: 'ENCOUNTER CLEARED!',
  continueToRewards: 'Continue to Rewards',
  zeroHealNote: 'Post-combat heal: 0 HP (Visit Repair Pits, Shops, or draft healing relics!)',
  eventGoldRes: 'Nice haul! Collected +{gold} 🪙 Gold Crowns.',
  eventWonDice: 'JACKPOT! The Rune-Dice land on triple crowns! +{gold} 🪙 and gained {skill}!',
  eventLostDice: 'Snake-eyes on parchment! The goblins pocket your 30 🪙 with a cheeky salute.',
  eventNeedGold: 'Need {cost} 🪙',
  restScavengeDesc: 'Gather +60 🪙 Gold Crowns from roadside wreckage.',

  // Mid-run Wandering Tinker Shop
  shopKicker: 'WANDERING TINKER SHOP',
  shopTitle: 'Spend Gold Crowns (🪙)',
  shopDesc: '“Freshly forged relics, emergency welding, and overclocking—Gold Crowns only, paladin!”',
  shopHealTitle: 'Emergency Field Repair',
  shopHealDesc: 'Restore 40% of Max Party HP (+{heal} HP).',
  shopUpgradeTitle: 'Anvil Overclock',
  shopUpgradeDesc: 'Upgrade 1 random owned Relic by +1 level!',
  shopLeave: 'Leave Shop → Exit Gates',
  soldOut: 'SOLD',
  upgradeDeltaPrefix: '▲ Upgrade:',

  // Monetization: Ads & Remove Ads Pass
  removeAdsBtn: 'Remove Ads',
  adFreeOwnedBadge: '👑 AD-FREE',
  removeAdsTitle: 'ROYAL AD-FREE PASS',
  removeAdsPitch: 'Support Harvais with a one-time unlock!',
  removeAdsPerk1: 'Permanently removes ALL interstitial ads between runs.',
  removeAdsPerk2: 'Instant FREE Draft Rerolls (no video ad required!).',
  removeAdsPerk3: 'Instant FREE Second Wind Revive (1×/run) & 2× Aether-Cogs!',
  buyRemoveAdsBtn: 'Unlock Ad-Free ({price})',
  restorePurchasesBtn: 'Restore Purchases',
  restoreSuccess: 'Royal Ad-Free Pass restored!',
  restoreNone: 'No previous purchase found for this account.',
  purchaseSuccess: 'Royal Ad-Free Pass unlocked! Thank you!',
  purchaseTestNote: 'Preview Mode: Real Google Play Billing activates once your RevenueCat API key is set.',
  adRerollBtn: '📺 Watch Ad: Free Reroll',
  adFreeRerollBtn: '👑 Ad-Free: Free Reroll',
  adReviveBtn: '📺 Watch Ad: Second Wind (45% HP)',
  adFreeReviveBtn: '👑 Ad-Free: Instant Second Wind!',
  adDoubleCogsBtn: '📺 Watch Ad: Double Cogs (+{bonus} ⚙)',
  adFreeDoubleCogsBtn: '👑 Ad-Free: Claim 2× Cogs (+{bonus} ⚙)',
  adCogsDoubledBadge: '✓ 2× Aether-Cogs Claimed!',
  adRerollLabel: 'Bonus Draft Reroll',
  adReviveLabel: 'Second Wind Revive',
  adDoubleCogsLabel: 'Double Aether-Cogs',
  adInterstitialLabel: 'Interstitial Break',
  adReviveSuccess: 'Second Wind! Back in the saddle at 45% HP + 15 Shield!',
  simAdTitle: 'ANDROID TEST AD PREVIEW',
  simAdCancel: 'Cancel Ad',
  simAdWait: 'Reward in {sec}s...',

  // Lil (Feral Foxlet), Pea (Peanut Companion), Squad & Tutorials
  squadHeading: 'ACTIVE SQUAD (PICK 2 LAUNCHERS)',
  lilTitle: 'Lil — Feral Foxlet',
  lilCardDesc: 'Fastest foxlet on the board (13 bounces!), Feral Bleed claws & 3 wild stances. Unlocks after beating Act III!',
  lilShort: 'Fast • Feral Bleed',
  lilStancePounce: '🐾 Pounce',
  lilStanceFoxfire: '🔥 Foxfire',
  lilStanceHowl: '🌙 Howl',
  peaTitle: 'Pea — Peanut Companion',
  peaCardDesc: 'Special 3rd board token! Never takes your turn—teleports every turn & gives HUGE speed, bounce, +1⚡ & damage boosts when bounced off!',
  peaActivePill: '🥜 PEA ON BOARD',
  peaEquipOn: '🥜 Pea: ACTIVE',
  peaEquipOff: '🥜 Pea: BENCHED',
  unlockHeroesSection: 'Unlockable Heroes & Companions (After 1st Act III Win)',
  lockedBeatAct3: 'Beat Act III once to unlock',
  charGuideBtn: '? Guide',
  tutSkipBtn: 'Skip Tutorial →',
  tutReenableLabel: 'First-Run & New Hero Tutorials',
  tutReenableDesc: 'Re-enable the Proving Grounds tutorial and Character Spotlights.',
  tutReenableBtn: 'Re-enable',
  tutReenabledToast: 'Tutorials re-enabled! Next run will guide you again.',
  cueResonanceReady: '⚡ RESONANCE READY! Aim into your partner!',
  cuePeaTip: '🥜 Bounce off Pea for +45% Speed & +1⚡!',
  cueChargeResonance: 'Hit foes to charge ⚡ Resonance ({cur}/{max})',
};

const NL: Dict = {
  // General & Title
  kicker: 'Een Tech-ievel Katapult-Roguelike',
  tagline: 'Twee helden, biljartfysica, vluchtige pigmenten & kapotsterke synergieën. Wissel elke beurt verplicht tussen Harv & Ais en bots ze op elkaar voor Resonantie-Combo’s!',
  cogsLabel: 'Ether-Tandwielen',
  sfxOn: 'Geluid Aan',
  sfxMuted: 'Gedempt',
  settings: 'Instellingen',
  close: 'Sluiten',
  back: 'Terug',
  skip: 'Overslaan',
  next: 'Volgende',
  continue: 'Doorgaan',
  launchRun: 'START EXPEDITIE',
  tutorialBtn: 'TUTORIAL: OEFENTERREIN',
  tutorialDoneTag: 'VOLTOOID',
  tutorialNewTag: 'SPEEL EERST!',
  forgePaletteBtn: 'DE SMIDSE & HET PALET',
  storyPrologueBtn: 'Verhaal-Proloog',
  harvTitle: 'Harv — Zuiger-Paladijn',
  harvCardDesc: 'Zwaar IJzerros, snelheidsschade & Verschroeide Uitlaat. Raak Ais om haar als biljartbal met 1,4× snelheid én schokgolf af te schieten!',
  aisTitle: 'Ais — Chromamant',
  aisCardDesc: 'Razendsnelle stuiters & Vluchtige Pigmenten. Raak Harv om zijn banden in verf te dopen en hem extra vaart te geven!',
  engineLabel: 'Motor',
  startPigmentLabel: 'Startpigment',
  unlockedAsc: 'Vrijgespeeld: Ascensie 0–{max} • Overwinningen: {wins}',

  // Settings Modal
  settingsTitle: 'RUNE-LEI INSTELLINGEN',
  languageLabel: 'Taal / Language',
  languageDesc: 'Kies de taal voor menu’s, verhaal en tutorial.',
  audioLabel: 'Gesynthetiseerd Geluid (SFX)',
  audioDesc: 'Motorgebrul, verfspatten en combo-klanken.',
  storyToggleLabel: 'Verhaal & Baas-Dialogen',
  storyToggleDesc: 'Toon korte verhaalscènes voor elk gebied en elke eindbaas.',
  on: 'AAN',
  off: 'UIT',
  replayTutorial: 'Start Interactieve Tutorial',
  replayPrologue: 'Lees Openingskroniek',

  // Forge & Palette
  forgeTitle: 'SMIDSE & PALET',
  tabForge: 'Harvs Smidse',
  tabPalette: 'Ais’ Palet',
  permUpgrades: 'Permanente Upgrades',
  harvEngineMods: 'Harvs IJzerros Motor-Mods',
  aisPigments: 'Ais’ Vluchtige Pigmenten',
  legendaryRelics: 'Vrij te spelen Legendarische Relieken',
  maxed: 'MAX',
  equipped: 'ACTIEF',
  equip: 'GEBRUIK',
  startBadge: 'START',
  setStart: 'KIES START',
  inPool: 'IN POOL',

  // Battle HUD
  relayBadge: 'ESTAFETTE +25%',
  restingBadge: 'VOLGENDE BEURT',
  harvShort: 'Zwaar • Uitlaatspoor',
  harvTires: 'Banden: {pigment}!',
  leadPickHint: 'Beurt 1: Kies Harv of Ais • Sleep om te richten',
  mandatoryHint: '{hero} is aan zet! Sleep om te richten • Tik vijand voor info',
  chaosMotion: 'CHAOS IN BEWEGING...',
  enemyTurn: 'VIJAND AAN ZET...',
  stageCleared: 'ARENA GEZUIVERD!',
  resonanceCanvas: 'RESONANTIE-COMBO',
  activeBuild: 'ACTIEVE BUILD',
  noSkillsYet: 'Nog geen vaardigheden gekozen! Zuiver deze arena voor je eerste synergie.',
  retreatTitle: 'Terug naar Titel (Behoud Tandwielen)',
  nextIntent: 'Volgende Actie:',
  armorLabel: 'Pantser',

  // Draft
  bossSpoils: 'BAASBUIT',
  encounterSpoils: 'GEVECHTSBUIT',
  draftHeading: 'Kies 1 van 3 Relieken',
  draftSub: 'Team-HP: ❤ {hp}/{maxHp} • Stapel synergieën om het spel te breken!',
  rerollDraft: 'Opnieuw Rollen ({left} over)',

  // Victory / Defeat
  victoryKicker: 'DE IJZEREN KROON VALT',
  defeatKicker: 'IJZERROS AFGESLAGEN',
  victoryTitle: 'OVERWINNING!',
  defeatTitle: 'VERSLAGEN',
  victorySub: 'Harv & Ais verbrijzelden De Soevereine Motor op Ascensie {asc}!',
  defeatSub: 'Gestopt bij {stage} ({title}). {reason}',
  ledgerTitle: 'Expeditie-Logboek',
  stageReached: 'Bereikte Fase',
  ascTier: 'Ascensie-Niveau',
  nextAscUnlocked: '(Volgende Ascensie Vrijgespeeld!)',
  skillsDrafted: 'Gekozen Vaardigheden',
  cogsBanked: 'Ether-Tandwielen Verdiend: +{run} ⚙ (Totaal: {total} ⚙)',
  rideAgain: 'OPNIEUW RIJDEN',
  visitForge: 'BEZOEK SMIDSE & PALET',
  returnTitle: 'Terug naar Titel',

  // Tutorial
  tutTitle: 'OEFENTERREIN',
  tutExit: 'Verlaat Tutorial',
  tutCompleteTitle: 'TRAINING VOLTOOID!',
  tutCompleteDesc: 'Je beheerst nu stuiterschoten, verplicht wisselen, Vluchtige Pigmenten en Resonantie-Combo’s!',
  tutReward: '+30 Ether-Tandwielen toegevoegd aan je Smidse-buidel!',
  tutStartReal: 'START ECHTE EXPEDITIE',
  tutStep1Title: 'STAP 1/4 — HARV & KATAPULT-RICHTEN',
  tutStep1Desc: 'Sleep TERUG op het scherm om Harvs stippellijn op de Oefenridder te richten en laat los! Let op zijn brandende Uitlaatspoor.',
  tutStep2Title: 'STAP 2/4 — VERPLICHT WISSELEN & AIS’ PIGMENTEN',
  tutStep2Desc: 'Helden wisselen elke beurt VERPLICHT—nu is Ais aan zet! Kies onderaan een Pigment (bijv. Karmozijn of Kobalt) en schiet Ais op een vijand om verf aan te brengen.',
  tutStep3Title: 'STAP 3/4 — RESONANTIE-COMBO!',
  tutStep3Desc: 'Harv is weer aan zet! Richt Harv recht OP Ais (zie de gouden ⚡ RESONANTIE-COMBO ring!) om haar met 1,4× snelheid en een schokgolf af te vuren!',
  tutStep4Title: 'STAP 4/4 — INSPECTEER GEVAREN & MAAK HET AF',
  tutStep4Desc: 'Tik op een vijand om zijn rode aanvalszone te inspecteren en schakel daarna alle overgebleven poppen uit om te slagen!',
  tutLockedToast: 'Verplicht wisselen! {hero} is nu aan zet.',
  relayFloat: 'ESTAFETTE-BOOST!',

  // Banners
  arenaCleared: 'ARENA GEZUIVERD!',
  underPar: 'Onder Par ({turns}/{par} beurten) • +{cogs} ⚙',
  cogsEarned: '+{cogs} Ether-Tandwielen',
  phase2Title: 'FASE 2: OVERKLOKTE KERN!',
  phase2Sub: 'De Soevereine Motor jaagt zijn V-16 ketel in het rood!',

  // World Map, Exit Gates, Events, Rest, Vault
  mapBtn: 'Kaart',
  worldMapTitle: 'EXPEDITIE WERELDKAART',
  actLabel: 'AKTE {num}',
  mapLegend: 'Stuiter na elk gevecht door een open Uitgangspoort om je route op de wereldkaart te kiezen!',
  mapCurrent: 'JIJ BENT HIER',
  mapNextAct: 'GA NAAR AKTE {num}',
  mapClose: 'Terug naar Arena',
  exitBannerTitle: 'UITGANGSPOORTEN OPEN!',
  exitBannerSub: 'Schiet en stuiter door jouw gekozen Wereldkaart-poort! Pak onderweg bonus ⚙!',
  exitPhaseHint: 'Stuiter door een gloeiende UITGANGSPOORT bovenaan!',
  exitRetryHint: 'Poort gemist! Sleep om opnieuw te schieten!',
  eliteBannerTag: 'ELITE-GEVECHT • 2× TANDWIELEN & ZELDZAME BUIT',

  // Events
  eventKicker: 'ONDERWEG-GEBEURTENIS',
  eventContinue: 'Door naar Uitgangspoorten',
  eventNeedCogs: 'Kost {cost} ⚙',
  eventCoolantRes: 'Je ketel spint! +10 Max HP en {heal} HP hersteld.',
  eventDipRes: 'Vluchtige verf stroomt door Harvs banden! Je kreeg {skill} (12 HP brandschade).',
  eventCogsRes: 'Mooie buit! +{cogs} Ether-Tandwielen bijgeschreven.',
  eventDupRes: 'Met lakzegel gedupliceerd! {skill} verbeterd naar Lv {lvl}!',
  eventDupEmptyRes: 'Nog geen relieken om te kopiëren—de klerk geeft je een nieuw Reliek: {skill}!',
  eventPassRes: 'Gestempeld & goedgekeurd! +22 Schild voor het volgende gevecht & +1 Reroll.',
  eventHealRes: 'Opgelapt en glanzend! {heal} HP hersteld.',
  eventFullHealRes: 'Het heiligdom gloeit warm op! Team-HP 100% hersteld!',

  // Repair Pit (Rest)
  restKicker: 'WEGKANT-REPARATIEPLEK',
  restTitle: 'Even Op Adem Komen',
  restDesc: 'Rook kringelt uit Harvs uitlaat terwijl Ais verse pigmenten mengt bij het vuur. Kies één kampactie:',
  restHealTitle: 'Sleutelen & Repareren',
  restHealDesc: 'Herstel 50% van Max Team-HP (+{heal} HP).',
  restUpgradeTitle: 'Reliek Overklokken',
  restUpgradeDesc: 'Upgrade 1 willekeurig eigen Reliek (+1 stapel), of krijg een nieuw Reliek.',
  restScavengeTitle: 'Langs de Weg Zoeken',

  // Aether Vault (Treasure)
  vaultKicker: 'ETHER-SCHATKLUIS',
  vaultTitle: 'Gildekluis Gekraakt!',
  vaultDesc: 'Jullie breken een verzegelde kist open vol Ether-Tandwielen én een Zeldzaam Reliek!',
  vaultClaim: 'Kies Reliek-Buit',

  // Mid-run save / continue / abandon & full reset
  continueRunBtn: 'HERVAT EXPEDITIE',
  continueRunMeta: 'Akte {act} • ❤ {hp}/{maxHp} • {skills} Relieken • A{asc}',
  abandonRunBtn: 'Opgeven',
  abandonConfirmBtn: 'Zeker Opgeven?',
  saveAndTitle: 'Opslaan & Naar Titel',
  abandonRunFull: 'Huidige Run Opgeven',
  dangerZone: 'Gevarenzone',
  resetProgressBtn: 'Alle Voortgang Wissen',
  resetProgressDesc: 'Wis permanent alle Tandwielen, Upgrades, Ascensies, Verhaalcycli & Actieve Run.',
  resetConfirmBtn: 'TIK NOGMAALS OM ALLES TE WISSEN!',

  // Story Cycles, Secrets & New Biomes
  cycleBadge: 'Kroniek-Cyclus {cycle} • Geheime Bazen: {secrets}/4',
  chromaticKeyBadge: '🔑 Chromatische Sleutel',
  secretClearedTitle: 'GEHEIME BAAS VERSLAGEN!',
  secretClearedSub: '🔑 Chromatische Sleutel gepakt! +{cogs} ⚙ & Legendarische Buit!',
  archivistPhase2Title: 'FASE 2: ONTBOUNDEN CHRONOMANTIE!',
  archivistPhase2Sub: 'De Eeuwige Archivaris scheurt de tijd open!',
  secretActLabel: 'GEHEIME AKTE IV',
  enterSecretAct: '🌌 BETREED GEHEIME AKTE IV',
  trueVictoryTitle: 'WARE OVERWINNING!',
  trueVictoryKicker: 'DE EEUWIGE LUS IS VERBROKEN',

  // Highway to Hell & Achievements
  realmModeBtn: '⚔ RIJKS-CAMPAGNE',
  hellModeBtn: '🔥 SNELWEG NAAR DE HEL',
  hellAct4Ready: 'Akte IV: De Duivel Open!',
  hellAct4Locked: 'Versla Hel Aktes I–III voor Akte IV',
  hellActLabel: 'HEL AKTE {num}',
  hellAct4Label: '😈 HEL AKTE IV',
  enterHellAct4: '😈 BETREED TROON VAN ZWAVEL',
  devilPhase2Title: 'FASE 2: APOCALYPS-OVERDRIVE!',
  devilPhase2Sub: 'Heer Zwavel jaagt zijn Helse Chopper in het rood!',
  finalEndingKicker: 'WARE & DEFINITIEVE EINDE',
  finalEndingTitle: 'DUIVEL VERSLAGEN!',
  achBtn: 'Prestaties',
  achScreenTitle: 'PRESTATIES & ONTGRENDEL-HINTS',
  achStorySection: 'Verhaal-Prestaties',
  achTrickSection: 'Truc- & Meesterschap-Prestaties',
  achUnlockedBadge: 'VRIJGESPEELD',
  achLockedBadge: 'VERGRENDELD',
  achHintPrefix: 'Hint:',
  achUnlocksPrefix: 'Ontgrendelt Winkelreliek:',
  achUnlockedBanner: 'PRESTATIE BEHAALD',
  achUnlockedSub: 'Nieuw Reliek nu te koop in Smidse & Palet!',
  shopLockedByAch: 'Behaal Prestatie om vrij te spelen:',
  viewAchHintsBtn: '🏆 Bekijk Prestatie-Hints',

  // Dual currencies, Pure Unlocks, Mid-run Shop, Stage Clear Summary, Resonance Charge
  goldLabel: 'Gouden Kronen',
  forgeSubtitle: 'Alleen vrijspelingen—geen stat-grind! Gebruik Ether-Tandwielen (⚙) voor nieuwe mods, verf & relieken.',
  forgeRelicsSection: 'Smidse-Relieken (Vrijspelen voor Runs)',
  achRelicsSection: 'Prestatie-Relieken',
  exitSecretHintSub: 'Wacht... flikkert daar een geheime scheur in de zijmuur?! Stuiter door een poort!',
  chromaticKeyToast: 'Chromatische Sleutel gepakt! Geheime Akte IV opent na Akte III!',
  stageClearHeading: 'GEVECHT GEWONNEN!',
  continueToRewards: 'Door naar Beloningen',
  zeroHealNote: 'Genezing na gevecht: 0 HP (Bezoek Rustplekken, Winkels of kies genezingsrelieken!)',
  eventGoldRes: 'Mooie buit! +{gold} 🪙 Gouden Kronen verzameld.',
  eventWonDice: 'JACKPOT! De Rune-Dobbelstenen tonen drie kronen! +{gold} 🪙 en je kreeg {skill}!',
  eventLostDice: 'Pech op perkament! De goblins strijken je 30 🪙 op met een grijns.',
  eventNeedGold: 'Kost {cost} 🪙',
  restScavengeDesc: 'Verzamel +60 🪙 Gouden Kronen uit wrakken langs de weg.',

  // Mid-run Wandering Tinker Shop
  shopKicker: 'RONDREIZENDE KETELLAPPER',
  shopTitle: 'Geef Gouden Kronen uit (🪙)',
  shopDesc: '“Vers gesmede relieken, noodreparaties en overklokken—alleen Gouden Kronen, paladijn!”',
  shopHealTitle: 'Noodreparatie',
  shopHealDesc: 'Herstel 40% van Max Team-HP (+{heal} HP).',
  shopUpgradeTitle: 'Aambeeld-Overklok',
  shopUpgradeDesc: 'Upgrade 1 willekeurig eigen Reliek met +1 niveau!',
  shopLeave: 'Verlaat Winkel → Uitgangspoorten',
  soldOut: 'UITVERKOCHT',
  upgradeDeltaPrefix: '▲ Verbetering:',

  // Monetization: Ads & Remove Ads Pass
  removeAdsBtn: 'Geen Reclame',
  adFreeOwnedBadge: '👑 RECLAMEVRIJ',
  removeAdsTitle: 'KONINKLIJKE RECLAMEVRIJE PAS',
  removeAdsPitch: 'Steun Harvais met een eenmalige ontgrendeling!',
  removeAdsPerk1: 'Verwijdert ALLE tussentijdse reclames voorgoed.',
  removeAdsPerk2: 'Direct GRATIS Reliek-Rerolls (geen advertentie kijken!).',
  removeAdsPerk3: 'Direct GRATIS Tweede Kans (1×/run) & 2× Ether-Tandwielen!',
  buyRemoveAdsBtn: 'Koop Reclamevrij ({price})',
  restorePurchasesBtn: 'Aankopen Herstellen',
  restoreSuccess: 'Koninklijke Reclamevrije Pas hersteld!',
  restoreNone: 'Geen eerdere aankoop gevonden voor dit account.',
  purchaseSuccess: 'Reclamevrije Pas ontgrendeld! Bedankt!',
  purchaseTestNote: 'Testmodus: Echte Google Play-betaling wordt actief zodra je RevenueCat API-sleutel is ingevuld.',
  adRerollBtn: '📺 Kijk Reclame: Gratis Reroll',
  adFreeRerollBtn: '👑 Reclamevrij: Gratis Reroll',
  adReviveBtn: '📺 Kijk Reclame: Tweede Kans (45% HP)',
  adFreeReviveBtn: '👑 Reclamevrij: Directe Tweede Kans!',
  adDoubleCogsBtn: '📺 Kijk Reclame: Dubbele Tandwielen (+{bonus} ⚙)',
  adFreeDoubleCogsBtn: '👑 Reclamevrij: Claim 2× Tandwielen (+{bonus} ⚙)',
  adCogsDoubledBadge: '✓ 2× Ether-Tandwielen Geclaimd!',
  adRerollLabel: 'Bonus Reliek-Reroll',
  adReviveLabel: 'Tweede Kans Herrijzenis',
  adDoubleCogsLabel: 'Dubbele Ether-Tandwielen',
  adInterstitialLabel: 'Reclamepauze',
  adReviveSuccess: 'Tweede Kans! Terug in het zadel met 45% HP + 15 Schild!',
  simAdTitle: 'ANDROID TEST-RECLAME VOORBEELD',
  simAdCancel: 'Reclame Annuleren',
  simAdWait: 'Beloning over {sec}s...',

  // Lil (Feral Foxlet), Pea (Peanut Companion), Squad & Tutorials
  squadHeading: 'ACTIEF TEAM (KIES 2 HELDEN)',
  lilTitle: 'Lil — Het Wilde Vosje',
  lilCardDesc: 'Snelste vosje op het bord (13 stuiters!), Wilde Bloeding-klauwen & 3 houdingen. Vrij na 1e Akte III winst!',
  lilShort: 'Snel • Wilde Bloeding',
  lilStancePounce: '🐾 Bespring',
  lilStanceFoxfire: '🔥 Vossenvuur',
  lilStanceHowl: '🌙 Gehuil',
  peaTitle: 'Pea — Pinda-Metgezel',
  peaCardDesc: 'Speciale 3e pion! Pakt nooit je beurt—teleporteert elke beurt & geeft ENORME snelheids-, stuiter-, +1⚡ & schadeboosts bij botsing!',
  peaActivePill: '🥜 PEA OP HET BORD',
  peaEquipOn: '🥜 Pea: ACTIEF',
  peaEquipOff: '🥜 Pea: OP DE BANK',
  unlockHeroesSection: 'Vrij te Spelen Helden & Metgezellen (Na 1e Akte III Winst)',
  lockedBeatAct3: 'Versla Akte III eenmaal',
  charGuideBtn: '? Gids',
  tutSkipBtn: 'Tutorial Overslaan →',
  tutReenableLabel: 'Eerste-Run & Helden-Tutorials',
  tutReenableDesc: 'Zet de Oefenterrein-tutorial en Helden-uitleg weer aan.',
  tutReenableBtn: 'Zet Aan',
  tutReenabledToast: 'Tutorials weer aangezet! Je volgende run legt alles opnieuw uit.',
  cueResonanceReady: '⚡ RESONANTIE KLAAR! Richt op je partner!',
  cuePeaTip: '🥜 Stuiter tegen Pea voor +45% Snelheid & +1⚡!',
  cueChargeResonance: 'Raak vijanden voor ⚡ Resonantie ({cur}/{max})',
};

const TABLES: Record<Language, Dict> = { en: EN, nl: NL };

export function t(
  lang: Language,
  key: string,
  vars?: Record<string, string | number>
): string {
  let str = TABLES[lang]?.[key] ?? EN[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}

export function tRarity(lang: Language, rarity: SkillRarity): string {
  if (lang === 'nl') {
    if (rarity === 'common') return 'GEWOON';
    if (rarity === 'rare') return 'ZELDZAAM';
    return 'LEGENDARISCH';
  }
  return rarity.toUpperCase();
}

export const PIGMENT_NL: Record<
  PigmentType,
  { name: string; short: string; description: string }
> = {
  crimson: {
    name: 'Karmozijn',
    short: 'Explosieve Ontlading',
    description: 'Besmeurde vijanden exploderen bij de volgende treffer en beschadigen nabije vijanden.',
  },
  cobalt: {
    name: 'Kobalt',
    short: 'Bliksemboog',
    description: 'Laat kettingbliksem overspringen naar de 2 dichtstbijzijnde vijanden bij impact.',
  },
  amber: {
    name: 'Barnsteen',
    short: 'Kinetische Impuls',
    description: 'Barnsteen-doelwitten raken geeft +28% snelheid, +1 stuiter en +4 Schild.',
  },
  viridian: {
    name: 'Smaragd',
    short: 'Alchemische Breuk',
    description: 'Breekt vijandelijk Pantser, veroorzaakt Bijtende Brand en verhoogt schade met +30%.',
  },
  violet: {
    name: 'Violet',
    short: 'Zwaartekrachtdraaikolk',
    description: 'Trekt nabije vijanden hard naar binnen voor verwoestende kettingbotsingen.',
  },
  obsidian: {
    name: 'Obsidiaan',
    short: 'Pantserbreker',
    description: 'Verbrijzelt 100% Pantser en deelt verpletterende schokschade uit (+35% tegen Bazen).',
  },
};

export const ENGINE_MOD_NL: Record<
  EngineModId,
  { name: string; tagline: string; description: string }
> = {
  siege_v2: {
    name: 'Belegering-V2 Standaard',
    tagline: 'Gebalanceerd IJzerros',
    description: 'Betrouwbare rune-zuiger twin. Stevige terugslag en constante uitlaatvlam.',
  },
  turbocharger: {
    name: 'Ether-Turbolader',
    tagline: 'Hoge-Toeren Stuiter',
    description: '+18% lanceersnelheid & +2 max stuiters voor Harv, iets lichter chassis.',
  },
  ram_plow: {
    name: 'Stormram-Ploeg',
    tagline: 'Kolossale Terugslag',
    description: '+35% massa & +45% terugslag. Slaat vijanden snoeihard tegen de muren.',
  },
  scorch_jet: {
    name: 'Drakenneus-Straal',
    tagline: 'Vlammend Uitlaatspoor',
    description: 'Uitlaatspoor is 40% breder, blijft langer branden en doet +65% brandschade.',
  },
  resonance_dynamo: {
    name: 'Resonantie-Dynamo',
    tagline: 'Voorgeladen Dynamo',
    description: 'Start elk gevecht met 2/3 Resonantie-lading al opgeladen!',
  },
};

export const UPGRADE_NL: Record<string, { name: string; description: string }> = {
  chassis_hp: {
    name: 'Versterkt Chassis',
    description: '+15 Max Team-HP per rang.',
  },
  piston_tuning: {
    name: 'Rune-Zuiger Afstelling',
    description: '+10% Basis-Botsingsschade voor beide helden per rang.',
  },
  pigment_potency: {
    name: 'Zuiver Pigment Malen',
    description: '+15% Pigmentreactie- & Schokgolfschade per rang.',
  },
  draught_flask: {
    name: 'Schildknaaps Elixertank',
    description: '+8% extra genezing na elk gewonnen gevecht.',
  },
  aether_magnet: {
    name: 'Ether-Tandwiel Magneet',
    description: '+15% meer Ether-Tandwielen van vijanden & eindbazen.',
  },
  draft_reroll: {
    name: 'Zegel van de Gildemeester',
    description: '+1 Reliek-Reroll per expeditie (max 3).',
  },
};

export const ASCENSION_NL: Array<{ title: string; effect: string }> = [
  { title: 'Ascensie 0 — Leerlingrit', effect: 'Royale genezing (45%), hoog machtsplafond, direct leuk en vergevingsgezind.' },
  { title: 'Ascensie 1 — Zwaar IJzer', effect: 'Vijanden krijgen +15% Max HP.' },
  { title: 'Ascensie 2 — Geslepen Kling', effect: 'Vijandelijke aanvallen doen +15% schade.' },
  { title: 'Ascensie 3 — Gildebelasting', effect: 'Genezing na gevechten verlaagd naar 32%.' },
  { title: 'Ascensie 4 — Elite-Patrouilles', effect: 'Meer gevechten bevatten Elite-vijanden met affixen.' },
  { title: 'Ascensie 5 — Strak Schema', effect: 'Par-beurtbonus is 1 beurt krapper.' },
  { title: 'Ascensie 6 — Gepantserde Bastions', effect: 'Eindbazen en Elites starten met extra Rune-Pantser.' },
  { title: 'Ascensie 7 — Overklokte Vijanden', effect: 'Vijanden krijgen totaal +35% Max HP & +25% schade.' },
  { title: 'Ascensie 8 — Verschroeide Rantsoenen', effect: 'Genezing na gevechten verlaagd naar 22%.' },
  { title: 'Ascensie 9 — Soeverein Decreet', effect: 'Eindbazen krijgen extra versterkingen & hardere fases.' },
  { title: 'Ascensie 10 — Grootmeester van de IJzeren Kroon', effect: 'Vijanden +55% HP, +40% schade, overal Elites. Pure glorie.' },
];

export const SKILL_NL: Record<string, { name: string; description: string; flavor: string }> = {
  prismatic_echo: {
    name: 'Prismatische Echo',
    description: 'Muurstuiters wekken 2 chromatische nabeelden per stapel op die vijanden opzoeken & verven.',
    flavor: '“Waarom één leerling gooien als licht in drieën breekt?”',
  },
  perpetual_resonance: {
    name: 'Eeuwige Resonantie',
    description: 'Resonantie-Combo’s geven +2 gratis stuiters, +30% snelheid en +45% schokgolfschade.',
    flavor: 'Newton huilde; de Gildemeester schreef mee.',
  },
  wall_slam_detonation: {
    name: 'Belegerings-Muurbreker',
    description: 'Vijanden die tegen een muur knallen exploderen voor 38% (+20%/stapel) van hun Max HP.',
    flavor: 'Kasseien blijken verrassend effectieve aambeelden.',
  },
  catalytic_ignition: {
    name: 'Katalytische Ontsteking',
    description: 'Harvs uitlaatspoor ontsteekt Ais’ pigmenten voor 2,1× (+0,6×/stapel) kettingexplosies.',
    flavor: 'Alchemische verf + rune-octaan = overtreding van het gildereglement.',
  },
  billiard_baron: {
    name: 'Biljart-Baron',
    description: 'Elke opeenvolgende treffer in één beurt vermenigvuldigt schade met ×1,22 (stapelbaar!).',
    flavor: 'Hoekzak. Dubbele band. Koninklijke klapper.',
  },
  pinball_monarch: {
    name: 'Flipper-Monarch',
    description: 'Muurstuiters versnellen helden met +10% per stapel in plaats van af te remmen, +18% schade per stuiter.',
    flavor: 'Wrijving is slechts een beleefde suggestie.',
  },
  chromatic_cascade: {
    name: 'Chromatische Cascade',
    description: 'Elke Pigmentreactie verspreidt dat Pigment naar 2 (+1/stapel) nabije vijanden & +30% reactieschade.',
    flavor: 'Eén druppel verpest het hele wandtapijt.',
  },
  nitro_overdrive: {
    name: 'Nitro-Overdrive',
    description: 'Harvs snelheidsschade schaalt ×1,45 per stapel. Top-snelheidstreffers ontketenen een schokgolf.',
    flavor: 'In het rood zingen de runen het luidst.',
  },
  tag_team_frenzy: {
    name: 'Estafette-Overklok',
    description: 'Elke verplichte heldenwissel geeft +35% extra schade, +20% snelheid en +8 Schild.',
    flavor: '“Jouw beurt, Blikmans!” “Pas op de verf, Groentje!”',
  },
  wax_seal_aegis: {
    name: 'Lakzegel-Aegis',
    description: 'Begin elke beurt met +10 Schild (+8/stapel). Resonantie-Combo’s herstellen +8 Schild.',
    flavor: 'Gecertificeerd door de Kanselarij van Grof Geweld.',
  },
  scrap_vampirism: {
    name: 'Ether-Hevel',
    description: 'Een vijand verslaan geneest 5 (+3/stapel) Team-HP en geeft +3 Ether-Tandwielen.',
    flavor: 'Eerst bergen, later rouwen.',
  },
  voltaic_axle: {
    name: 'Voltaïsche As',
    description: 'Harvs zware treffers slaan bliksem over naar 1 (+1/stapel) nabije vijand voor 60% schade.',
    flavor: 'Statische lading van ijzeren banden op zijden tapijten.',
  },
  pigment_bombard: {
    name: 'Meesterpalet',
    description: 'Ais krijgt +2 max stuiters en brengt 2 lagen Pigment aan (×1,5 reactiekracht).',
    flavor: 'Dubbele grondverf voor maximaal constructief falen.',
  },
  double_shift: {
    name: 'Dubbele Zuigerkracht',
    description: 'Beide helden krijgen +22% lanceersnelheid en +30% terugslag.',
    flavor: 'Direct vanuit de tweede versnelling de ruimte in.',
  },
  exhaust_furnace: {
    name: 'Drakenoven-Uitlaat',
    description: 'Harvs Verschroeide Uitlaat doet +70% schade en laat bredere vuurplassen achter.',
    flavor: 'Ruikt naar zwavel, ozon en verschroeide tolpoorten.',
  },
  chromatic_nova: {
    name: 'Chromatische Supernova',
    description: 'Elke 3e treffer van Ais (of elke Resonantie-Combo) ontketent een volle Nova binnen 165px.',
    flavor: 'Alle vijf verboden pigmenten, geschud, niet geroerd.',
  },
  domino_juggernaut: {
    name: 'Domino-Kolos',
    description: 'Vijanden die tegen andere vijanden botsen doen 140% (+60%/stapel) bowlingschade aan BEIDE.',
    flavor: 'Strike! Zelfs de tolpoort telt als kegel.',
  },
  painted_ricochet: {
    name: 'Muurschildering-Stuiter',
    description: 'Muren beschilderd door Ais geven +30% snelheid bij stuiteren en dopen de held in dat Pigment.',
    flavor: 'Bordjes met “Natte Verf” worden straal genegeerd.',
  },
  crit_crankshaft: {
    name: 'Uurwerk Krit-Nokkenas',
    description: '+22% kans op Kritieke Treffer per stapel. Krits doen ×1,85 schade.',
    flavor: 'Precisietiming op 9.000 toeren per twee weken.',
  },
  relic_philosopher_sparkplug: {
    name: 'Bougie der Wijzen',
    description: 'Resonantie-Combo’s zetten BEIDE helden in Overdrive (+35% snelheid, +50% schade) en activeren extra reacties!',
    flavor: 'Verandert loodzware vaart in puur gouden chaos.',
  },
  relic_runeslate_exploit: {
    name: 'Zero-Day Rune-Lei',
    description: 'De eerste vijand die je elke beurt raakt verliest al zijn Pantser en krijgt ×2,0 schade.',
    flavor: '“Heb je al geprobeerd hun firewall uit te zetten met een motorfiets?”',
  },
  relic_infinite_flywheel: {
    name: 'Eeuwig Vliegwiel',
    description: 'Helden negeren 40% vloerwrijving en krijgen +4 stuiters. Elke 4e stuiter vuurt een doelzoekende schicht.',
    flavor: 'Verboden door drie gilden en twee wetten van de thermodynamica.',
  },
  alchemist_overpressure: {
    name: 'Alchemistische Overdruk',
    description: 'Elke 2e Pigmentreactie veroorzaakt direct een tweede willekeurige Pigmentreactie (+25% reactieschade/stapel).',
    flavor: 'Eerst mengen, daarna de postcode evacueren.',
  },
  siege_grapple: {
    name: 'Belegerings-Enterketting',
    description: 'Harvs eerste treffer elke beurt trekt 2 (+1/stapel) nabije vijanden hard naar binnen voor kettingklappen.',
    flavor: 'Kom eens even mijn spatbord van dichtbij bekijken.',
  },
  quantum_inkwell: {
    name: 'Kwantum-Inktpot',
    description: 'Ais brengt haar Pigment aan én veroorzaakt direct een extra Kobalt/Karmozijn-ontlading op het doelwit!',
    flavor: 'In twee kleuren tegelijk totdat het je gezicht raakt.',
  },
  mirror_shield: {
    name: 'Spiegelschild-Chassis',
    description: 'Wanneer Team-Schild schade blokkeert, weerkaats 250% (+100%/stapel) terug naar een willekeurige vijand.',
    flavor: 'Gepolijst chroom geldt als middeleeuwse zelfverdediging.',
  },
  ricochet_capacitor: {
    name: 'Stuiter-Condensator',
    description: 'Elke muur- of obstakelstuiter laadt +16% (+8%/stapel) extra schade op voor de volgende treffer!',
    flavor: 'Stuiterschoten sparen met samengestelde rente.',
  },
  phoenix_exhaust: {
    name: 'Feniks-Uitlaatdemper',
    description: 'Eenmaal per gevecht herstelt dodelijke schade in plaats daarvan 35% HP en verschroeit ALLE vijanden voor 95 schade!',
    flavor: 'Knalt hard genoeg om de vorige dynastie wakker te maken.',
  },
  bumper_barony: {
    name: 'Bumper-Baronie',
    description: 'Stuiteren tegen een wegversperring, prisma of slinger vuurt 2 (+1/stapel) doelzoekende scherven af.',
    flavor: 'Elk obstakel is stiekem een bondgenoot met een slechte houding.',
  },
  golden_gearbox: {
    name: 'Gouden Tandwielkast',
    description: '+1% totale schade per 5 Ether-Tandwielen in je bezit (schaalt per stapel, tot +120%/stapel!).',
    flavor: 'Blijkt dat geld WEL kinetische energie koopt.',
  },
  chromatic_siphon: {
    name: 'Chromatische Hevel',
    description: 'Elke Pigmentreactie herstelt +4 Schild en +2 Team-HP per stapel.',
    flavor: 'Verse verf geneest bijna alles behalve tolboetes.',
  },
  twin_comet: {
    name: 'Tweelingkomeet-Resonantie',
    description: 'Resonantie-Combo’s vuren een Zonnestraal door de dichtstbijzijnde vijand voor 85 (+55/stapel) schade!',
    flavor: 'Twee helden gaan naar binnen, één ruimte-aanval komt naar buiten.',
  },
  relic_crown_breaker: {
    name: 'Kroonbreker-Zuiger',
    description: '+45% schade tegen Eindbazen, Geheime Bazen & Elites. Resonantie-Combo’s breken 18 Pantser van alle vijanden!',
    flavor: 'Speciaal gesmeed voor het omverwerpen van monarchieën.',
  },
  relic_prism_lens: {
    name: 'Archivaris’ Prismalens',
    description: 'Chromatische Nabeelden doen ×2,0 schade, en elke gedode vijand wekt 2 doelzoekende Nabeelden op!',
    flavor: 'Breekt één nederlaag op in een kettingreactie.',
  },
  relic_sovereign_supercharger: {
    name: 'Soevereine Supercharger',
    description: 'Beide helden krijgen +28% botsingsschade en +2 maximale stuiters tijdens de hele expeditie.',
    flavor: 'Rechtstreeks van het koninklijke V-16 spruitstuk gesloopt.',
  },
  relic_molten_treads: {
    name: 'Gesmolten Smeedbanden',
    description: 'Harvs Verschroeide Uitlaat doet ×2,0 schade en laat gloeiende magmaplassen achter die 2× langer branden!',
    flavor: 'Laat gloeiende bandensporen achter in massief basalt.',
  },
  relic_rift_stabilizer: {
    name: 'Kloof-Stabilisator',
    description: 'Teleporteren of stuiteren tegen Prisma-Pilaren ontketent een Astrale Puls (65 schade) en geeft +10 Schild.',
    flavor: 'Houdt beide wielen stevig in minstens twee dimensies tegelijk.',
  },
  relic_chronicle_bookmark: {
    name: 'Kroniek-Boekenlegger',
    description: 'Begin elk gevecht met +25 Schild en krijg +10% kans op Kritieke Treffers op alle aanvallen.',
    flavor: 'Precies gevouwen op de bladzijde waar de helden winnen.',
  },
  relic_brimstone_carburetor: {
    name: 'Zwavel-Carburateur',
    description: 'Harvs snelheidsschade schaalt ×1,55 hoger en bij elke lancering ontvlamt hij nabije vijanden voor 45 schade!',
    flavor: 'Draait uitsluitend op 666-octaan zwaveldamp.',
  },
  relic_devils_pinkslip: {
    name: 'Eigendomsbewijs van de Duivel',
    description: 'Alle schade ×1,35, +20% Krit-kans, en elke Resonantie-Combo ontketent gratis een Chromatische Supernova!',
    flavor: 'Getekend in zegellak, bloed en kleine lettertjes.',
  },
  relic_domino_crown: {
    name: 'Flipperkeizer-Kroon',
    description: 'Elke treffer bij een 5× Combo of hoger ontketent een schokgolf-explosie van 45 schade!',
    flavor: 'Tilt-waarschuwingen zijn voor amateurs.',
  },
  relic_harmonic_tuning_fork: {
    name: 'Harmonische Stemvork',
    description: 'Resonantie-Combo’s geven BEIDE helden +35% snelheid, +14 Schild, en resetten hun stuiterteller naar 0!',
    flavor: 'Klinkt precies in de toonsoort van gemotoriseerde chaos.',
  },
  relic_untouchable_halo: {
    name: 'Onaantastbare Aureool',
    description: 'Begin elke beurt met +18 Schild en doe +30% extra schade zolang je Team-HP vol is!',
    flavor: 'Blinkend chroom, nul deuken.',
  },
  relic_anvil_walls: {
    name: 'Aambeeld-Muren',
    description: 'Vijandelijke Muurklappen doen ×2,5 schade en verbrijzelen 14 Pantser bij elke muurbotsing!',
    flavor: 'De arenamuren zijn geüpgraded naar gietijzer.',
  },
  relic_prismatic_cauldron: {
    name: 'Prismatische Ketel',
    description: 'Elke Pigmentreactie besmeurt automatisch de dichtstbijzijnde onbeschilderde vijand met een Vluchtig Pigment!',
    flavor: 'Raakt nooit leeg en blijft nooit binnen de lijntjes.',
  },
  relic_mint_press: {
    name: 'Keizerlijke Muntpers',
    description: 'Elke verslagen vijand levert +60% extra Gouden Kronen & Ether-Tandwielen op en herstelt +3 Team-HP.',
    flavor: 'Perst glimmende munten rechtstreeks uit verslagen vijanden.',
  },
  dynamo_alternator: {
    name: 'Dynamo-Wisselstroom',
    description: 'Verlaagt benodigde Resonantie-lading met -1 per stapel (3 → 2 → 1 vijandtreffer!) en +15% Resonantie-schade.',
    flavor: 'Kortsluiting rechtstreeks van bumper naar bumper.',
  },
  relic_precharged_cap: {
    name: 'Voorgeladen Condensator',
    description: 'Begin ELK gevecht met VOLLE Resonantie-lading (direct klaar op Beurt 1!) en +10% schokgolfbereik.',
    flavor: 'Altijd opgeladen door Harvs stationaire uitlaat.',
  },
  relic_echo_capacitor: {
    name: 'Overladen Vliegwiel',
    description: 'Elke Resonantie-Combo geeft direct +1 Resonantie-lading per stapel terug en +25% schokgolfschade.',
    flavor: 'Halve laadtijd, dubbele ravage.',
  },
  relic_field_medic_kit: {
    name: 'Schildknaaps Veldset',
    description: 'Herstelt 12 (+8/stapel) Team-HP na het winnen van elk gevecht!',
    flavor: 'Ducttape, zalf en optimistisch laswerk.',
  },
  relic_tinker_vip_card: {
    name: 'Ketellapper Gildepas',
    description: 'Alle prijzen in de Rondreizende Winkel zijn 30% goedkoper en je krijgt +1 extra Reroll!',
    flavor: 'Gepikt van een notaris die even niet oplette.',
  },
  relic_bounty_ledger: {
    name: 'Struikrover-Kasboek',
    description: 'Verdien +35% (+25%/stapel) meer Gouden Kronen uit elk gevecht en elke Schatkluis!',
    flavor: 'Int de tol zelf maar eens voor de verandering.',
  },
  relic_peanut_pod: {
    name: 'Dubbele Pindadop',
    description: 'VERMENIGVULDIGT PEA! Plaatst +1 extra teleporterende Pea per stapel (tot 4 Pea’s!) & +20% Pea-boostschade!',
    flavor: 'Eén pinda is een snack. Vier pinda’s zijn een deeltjesversneller.',
  },
  roasted_peanuts: {
    name: 'Honing-Geroosterde Stuiter',
    description: 'Tegen Pea stuiteren vuurt 3 (+1/stapel) knapperige Nootscherven af en geneest +4 (+2/stapel) Team-HP!',
    flavor: 'Zoet, zout en licht explosief.',
  },
  wild_pounce_claws: {
    name: 'Scherpe Vosjesklauwen',
    description: 'Lils snelle treffers slaan TWEEMAAL (+40%/stapel 2e klauwschade) en krijgen +18% Krit-kans!',
    flavor: 'Te schattig om te blokken, te snel om te ontwijken.',
  },
  feral_pack_howl: {
    name: 'Roedel-Gehuil',
    description: 'Lils Wilde Bloeding doet +65% schade per stapel en verspreidt 2 Bloeding naar nabije vijanden bij kill!',
    flavor: 'Het hele bos trilt als een klein vosje brult.',
  },
  foxfire_tails: {
    name: 'Negenstaart Vossenvuur',
    description: 'Elke 3e stuiter van Lil barst los in Vossenvuur (50×stapel schade binnen 145px) en geeft +1 ⚡ Resonantie!',
    flavor: 'Laat smaragd-gouden vonken achter op elke kassei.',
  },
};

export const STAGE_NL: Record<number, { biomeName: string; title: string; subtitle: string; stageLabel?: string }> = {
  0: { biomeName: 'De Kasseien-Tolweg', title: 'Mijlpaal-Hinderlaag', subtitle: 'Wegversperringen & gladde asolie' },
  1: { biomeName: 'De Kasseien-Tolweg', title: 'Sappeurs-Controlepost', subtitle: 'Smalle doorgangen & explosieve goblins' },
  2: { biomeName: 'De Kasseien-Tolweg', title: 'De Tolpoort-Kolos', subtitle: 'Gepast betalen in bot geweld', stageLabel: '1-BAAS' },
  3: { biomeName: 'De Rune-Lei Bazaar', title: 'Prisma-Passage', subtitle: 'Kristallen bumpers & teleporteerkramen' },
  4: { biomeName: 'De Rune-Lei Bazaar', title: 'Versleutelde Steeg', subtitle: 'Dubbele portalen & razendsnelle stuiters' },
  5: { biomeName: 'De Rune-Lei Bazaar', title: 'De Groot-Algoritmant', subtitle: 'Berekend geweld & firewall-drones', stageLabel: '2-BAAS' },
  6: { biomeName: 'Citadel van de IJzeren Kroon', title: 'De Lasergracht-Brug', subtitle: 'Zengende lasergrachten & Koninklijke Mecha-Wachters' },
  7: { biomeName: 'Citadel van de IJzeren Kroon', title: 'Slinger-Gieterij', subtitle: 'Zwaaiende ijzerslingers & gepantserde voorhoede' },
  8: { biomeName: 'Citadel van de IJzeren Kroon', title: 'De Soevereine Motor', subtitle: 'Meerfasige Keizerlijke Ketelkern', stageLabel: 'EINDBAAS' },
  9: { biomeName: 'De Verzonken Gieterij', title: 'Slakkengracht-Smidse', subtitle: 'Gesmolten grachten & IJzeren Ketelhonden' },
  10: { biomeName: 'De Verzonken Gieterij', title: 'Aambeeld-Band', subtitle: 'Zwaaiende smeedhamers & slaksmeden' },
  11: { biomeName: 'De Verzonken Gieterij', title: 'De Smeltkroes-Kolos', subtitle: 'Wandelende Hoogoven-Tiran', stageLabel: '2F-BAAS' },
  12: { biomeName: 'Het Astraal Scriptorium', title: 'Kantlijn der Eeuwigheid', subtitle: 'Sterrenportalen & Chrono-Wachters' },
  13: { biomeName: 'Het Astraal Scriptorium', title: 'Uurwerk-Censuurhal', subtitle: 'Dubbele portalen & astrale censors' },
  14: { biomeName: 'Het Astraal Scriptorium', title: 'De Eeuwige Archivaris', subtitle: 'Architect van de Oneindige Lus', stageLabel: 'WARE BAAS' },
  15: { biomeName: 'Geheime Kloof: Spookweg', title: 'De Spook-Tolinner', subtitle: 'Geheime Baas • Bewaakt Chromatische Sleutel!', stageLabel: '🌌 GEHEIM' },
  16: { biomeName: 'Geheime Kloof: Glitch-Kantlijn', title: 'De Glitch-Schrijver', subtitle: 'Geheime Baas • Bewaakt Chromatische Sleutel!', stageLabel: '🌌 GEHEIM' },
  17: { biomeName: 'Geheime Kloof: Gouden Kluis', title: 'De Vergulde Automaat', subtitle: 'Geheime Baas • Bewaakt Chromatische Sleutel!', stageLabel: '🌌 GEHEIM' },
  18: { biomeName: 'De Zwavel-Snelweg', title: '666-Octaan Oprit', subtitle: 'Hellevuur-lasers & Zwavel-Imps' },
  19: { biomeName: 'De Zwavel-Snelweg', title: 'Verschroeid Viaduct', subtitle: 'Dubbele zwavelbarricades & nitro-imps' },
  20: { biomeName: 'De Zwavel-Snelweg', title: 'Cerberus, Driezuiger-Hond', subtitle: 'Wachter van de Zwavel-Afrit', stageLabel: '🔥 H1-BAAS' },
  21: { biomeName: 'Het Obsidiaan Tol-Doolhof', title: 'Kleine-Lettertjes Labyrint', subtitle: 'Demonenportalen & Contract-Demonen' },
  22: { biomeName: 'Het Obsidiaan Tol-Doolhof', title: 'Slinger-Auditzaal', subtitle: 'Zwaaiende obsidiaangewichten & schuldinners' },
  23: { biomeName: 'Het Obsidiaan Tol-Doolhof', title: 'Mammon, Bewaker der Schulden', subtitle: '666% Rente per Beurt', stageLabel: '🔥 H2-BAAS' },
  24: { biomeName: 'Oven van Negen Tandwielen', title: 'Negen-Tandwiel Smeltkroes', subtitle: 'Afgrond-Wachters & hellevuurgrachten' },
  25: { biomeName: 'Oven van Negen Tandwielen', title: 'Ontstekingskamer', subtitle: 'Zwaaiende ketelkettingen & voorhoede' },
  26: { biomeName: 'Oven van Negen Tandwielen', title: 'De Hellevaart-Belegeringsmotor', subtitle: '32-Cilinder Onderwereld-Locomotief', stageLabel: '🔥 H3-BAAS' },
  27: { biomeName: 'Troon van Zwavel', title: 'Fluwelen Koord van de Hel', subtitle: 'Lijfwachten van Heer Zwavel' },
  28: { biomeName: 'Troon van Zwavel', title: 'Zwavel Rode Loper', subtitle: 'Laatste warming-up voor de Duivel' },
  29: { biomeName: 'Troon van Zwavel', title: 'Heer Zwavel — De Duivel', subtitle: 'Eindbaas van de Snelweg naar de Hel', stageLabel: '😈 DE DUIVEL' },
};

export const ENEMY_NL: Record<string, { name: string; lore: string }> = {
  highwayman: {
    name: 'Struikrover-Ridder',
    lore: 'Int “wegonderhoudskosten” met een stoomverhitte hellebaard.',
  },
  steam_goblin: {
    name: 'Stoom-Goblin Sappeur',
    lore: 'Bond een fluitketel op zijn rug en noemde het luchtvaarttechniek.',
  },
  toll_juggernaut: {
    name: 'De Tolpoort-Kolos',
    lore: 'Alleen gepast geld. Overtreders worden platgewalst tot wettig betaalmiddel.',
  },
  signal_mage: {
    name: 'Signaal-Magiër',
    lore: 'Zendt ongevraagde vloeken uit over onversleutelde Rune-Lei frequenties.',
  },
  drone_hawk: {
    name: 'Uurwerk Drone-Havik',
    lore: 'Bezorgt pakketjes—en vlijmscherpe klauwen—binnen twee beurten.',
  },
  algorithmancer: {
    name: 'De Groot-Algoritmant',
    lore: 'Voorspelt je volgende zet met 12.000 verluchte perkament-spreadsheets.',
  },
  mecha_guard: {
    name: 'Koninklijke Mecha-Wachter',
    lore: 'Gezworen de IJzeren Kroon te verdedigen, tweemaal daags geolied.',
  },
  shield_node: {
    name: 'Aegis-Relais Pyloon',
    lore: 'Voedt ondoordringbaar rune-pantser rechtstreeks aan De Soevereine Motor.',
  },
  sovereign_engine: {
    name: 'De Soevereine Motor',
    lore: 'Een complete middeleeuwse monarchie geperst in één razende V-16 ketel.',
  },
  magma_smith: {
    name: 'Slakhamer-Smid',
    lore: 'Smeedt belegeringsassen met blote handschoenen en nul arbo-regels.',
  },
  boiler_hound: {
    name: 'IJzeren Ketelhond',
    lore: 'Blaft oververhitte stoom en sprint recht over oliesporen.',
  },
  crucible_colossus: {
    name: 'De Smeltkroes-Kolos',
    lore: 'Een wandelende hoogoven die indringers omsmelt tot verse tolmunten.',
  },
  arch_censor: {
    name: 'Astrale Aartscensor',
    lore: 'Schrapt ongeoorloofde natuurkundewetten met energierijke inktstralen.',
  },
  chrono_sentinel: {
    name: 'Chrono-Tandwiel Wachter',
    lore: 'Houdt de IJzeren Kroon draaiende over alle tijdlijnen heen.',
  },
  eternal_archivist: {
    name: 'De Eeuwige Archivaris',
    lore: 'Ware architect van de Tech-ievel lus—herschrijft de geschiedenis op een oneindige Rune-Lei.',
  },
  phantom_collector: {
    name: 'De Spook-Tolinner',
    lore: 'Spookt over een illegale sluiproute en int achterstallige eeuwen in één klap.',
  },
  glitch_scribe: {
    name: 'De Glitch-Schrijver',
    lore: 'Verklungelde haar eigen Rune-Lei en viel tussen de marges van de werkelijkheid.',
  },
  gilded_automaton: {
    name: 'De Vergulde Automaat',
    lore: 'Massief gouden pantser gefinancierd door 900 jaar aan tolberekeningen.',
  },
  hell_imp: {
    name: 'Zwavel Motor-Imp',
    lore: 'Rijdt op een vlammende eenwieler zonder remmen en met oneindige verkeerswoede.',
  },
  sulfur_knight: {
    name: 'Zwavel Snelweg-Ridder',
    lore: 'Patrouilleert op de Zwavel-Snelweg en schrijft boetes in vloeibaar magma.',
  },
  cerberus_hound: {
    name: 'Cerberus, Driezuiger-Hond',
    lore: 'Drie opgevoerde uitlaatsnuiten, één verwoestende stormloop.',
  },
  contract_demon: {
    name: 'Kleine-Lettertjes Demon',
    lore: 'Vuurt bindende clausules af in vetgedrukte karmozijnrode laserstralen.',
  },
  cinder_drone: {
    name: 'Sintelvleugel-Onderschepper',
    lore: 'Gesmeed uit demonische lakzegels en opgevoerde sintels.',
  },
  mammon_warden: {
    name: 'Mammon, Bewaker der Schulden',
    lore: 'Rekent 666% samengestelde rente per beurt en teleporteert langs tolkluizen.',
  },
  abyssal_juggernaut: {
    name: 'Afgrond Oven-Wachter',
    lore: 'Zes ton gepunt obsidiaan aangedreven door pure onderwereldstoom.',
  },
  infernal_engine: {
    name: 'De Hellevaart-Belegeringsmotor',
    lore: 'De demonische grote broer van De Soevereine Motor—een 32-cilinder hellevuur-locomotief.',
  },
  the_devil: {
    name: 'Heer Zwavel — De Duivel',
    lore: 'Directeur van de Snelweg naar de Hel. Rijdt een vlammende Helse Chopper en verzamelt legendarische zielen.',
  },
};
