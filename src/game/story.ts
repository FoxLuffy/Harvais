import type { StorySequence } from './types';

export const PROLOGUE_STORY: StorySequence = {
  id: 'prologue',
  title: {
    en: 'PROLOGUE: THE IRON CROWN’S TOLL',
    nl: 'PROLOOG: DE TOL VAN DE IJZEREN KROON',
  },
  lines: [
    {
      speaker: 'narrator',
      speakerName: { en: 'Chronicle of Harvais', nl: 'Kroniek van Harvais' },
      portraitIcon: '📜',
      accentColor: '#d4a359',
      text: {
        en: 'Since the High Chancery fused medieval feudalism with rogue boiler-tech, the realm runs on Rune-Slates, sky-high tolls, and the roaring V-16 heart of The Sovereign Engine.',
        nl: 'Sinds de Hoge Kanselarij de middeleeuwen versmolt met losgeslagen keteltechniek, draait het rijk op Rune-Leien, torenhoge tol en het brullende V-16 hart van De Soevereine Motor.',
      },
    },
    {
      speaker: 'harv',
      speakerName: { en: 'Harv — Piston Paladin', nl: 'Harv — Zuiger-Paladijn' },
      portraitIcon: '🏍️',
      accentColor: '#f59e0b',
      text: {
        en: '“When my warhorse fell, the Guild told me to retire. So I bolted a salvaged siege-engine onto two wheels and built an Iron-Steed. Nobody charges ME a toll.”',
        nl: '“Toen mijn strijdros viel, zei het Gilde dat ik met pensioen moest. Dus bouwde ik van een belegeringsmotor een IJzerros op twee wielen. Niemand laat MIJ tol betalen.”',
      },
    },
    {
      speaker: 'ais',
      speakerName: { en: 'Ais — Chromamancer', nl: 'Ais — Chromamant' },
      portraitIcon: '🎨',
      accentColor: '#38bdf8',
      text: {
        en: '“And when the Royal Scribes banned my volatile pigments for ‘bending physics without a permit’, I stole the master palette. Ready to crash the Citadel, Tin-Can?”',
        nl: '“En toen de Koninklijke Schrijvers mijn vluchtige pigmenten verboden wegens ‘natuurkunde buigen zonder vergunning’, nam ik het meesterpalet mee. Klaar om de Citadel binnen te knallen, Blikmans?”',
      },
    },
    {
      speaker: 'harv',
      speakerName: { en: 'Harv — Piston Paladin', nl: 'Harv — Zuiger-Paladijn' },
      portraitIcon: '⚡',
      accentColor: '#fde047',
      text: {
        en: '“Remember the pact, Kid: we take turns leading the charge—one after the other. And if I clip your cloak at full throttle, hang on for the Resonance Shockwave!”',
        nl: '“Onthoud onze afspraak, Groentje: we wisselen elke beurt af wie de aanval inzet. En als ik je mantel op volle toeren aantik, houd je dan vast voor de Resonantie-Schokgolf!”',
      },
    },
  ],
};

export const STAGE_STORIES: Record<number, StorySequence> = {
  0: {
    id: 'stage_0',
    title: {
      en: 'ACT I: THE COBBLESTONE TURNPIKE',
      nl: 'AKTE I: DE KASSEIEN-TOLWEG',
    },
    lines: [
      {
        speaker: 'harv',
        speakerName: { en: 'Harv', nl: 'Harv' },
        portraitIcon: '🏍️',
        accentColor: '#f59e0b',
        text: {
          en: '“Highwayman Knights blocking the turnpike with barricades and spilled axle oil. Good—my tires love a greasy drift.”',
          nl: '“Struikrover-Ridders blokkeren de tolweg met wegversperringen en gemorste asolie. Mooi—mijn banden houden van een gladde drift.”',
        },
      },
      {
        speaker: 'ais',
        speakerName: { en: 'Ais', nl: 'Ais' },
        portraitIcon: '🎨',
        accentColor: '#38bdf8',
        text: {
          en: '“Coat them in my pigments, then slam into them—or bounce into ME for a Resonance Combo. Let’s paint the highway!”',
          nl: '“Smeer ze onder met mijn pigmenten en knal erop—of stuiter tegen MIJ aan voor een Resonantie-Combo. Tijd om de snelweg te schilderen!”',
        },
      },
    ],
  },
  2: {
    id: 'stage_2',
    title: {
      en: 'BOSS: THE TOLL-BOOTH JUGGERNAUT',
      nl: 'BAAS: DE TOLPOORT-KOLOS',
    },
    lines: [
      {
        speaker: 'boss',
        speakerName: { en: 'Toll-Booth Juggernaut', nl: 'De Tolpoort-Kolos' },
        portraitIcon: '👑',
        accentColor: '#ef4444',
        text: {
          en: '“HALT, UNLICENSED MOTORIST! EXACT CHANGE ONLY—FOUR HUNDRED GOLD COGS OR IMMEDIATE FLATTENING!”',
          nl: '“HALT, ONGEREGISTREERDE MOTORRIJDER! ALLEEN GEPAST GELD—VIERHONDERD GOUDEN TANDWIELEN OF ONMIDDELLIJKE PLATWALSING!”',
        },
      },
      {
        speaker: 'harv',
        speakerName: { en: 'Harv', nl: 'Harv' },
        portraitIcon: '🏍️',
        accentColor: '#f59e0b',
        text: {
          en: '“Watch the red charge lanes, Ais! Let’s pay this walking toll-gate in high-velocity iron!”',
          nl: '“Let op die rode stormbanen, Ais! Laten we deze wandelende tolpoort betalen in keihard ijzer op volle snelheid!”',
        },
      },
    ],
  },
  3: {
    id: 'stage_3',
    title: {
      en: 'ACT II: THE RUNE-SLATE BAZAAR',
      nl: 'AKTE II: DE RUNE-LEI BAZAAR',
    },
    lines: [
      {
        speaker: 'ais',
        speakerName: { en: 'Ais', nl: 'Ais' },
        portraitIcon: '🎨',
        accentColor: '#38bdf8',
        text: {
          en: '“Ah, the Rune-Slate Bazaar—where Signal-Mages spam wax-seal notifications and warp-stalls fold space. Those crystal prism pillars will supercharge our bounces!”',
          nl: '“Ah, de Rune-Lei Bazaar—waar Signaal-Magiërs lakzegel-meldingen spammen en portaalkramen de ruimte vouwen. Die kristallen prisma-pilaren geven onze stuiters een turboboost!”',
        },
      },
    ],
  },
  5: {
    id: 'stage_5',
    title: {
      en: 'BOSS: THE GRAND ALGORITHMANCER',
      nl: 'BAAS: DE GROOT-ALGORITMANT',
    },
    lines: [
      {
        speaker: 'boss',
        speakerName: { en: 'Grand Algorithmancer', nl: 'De Groot-Algoritmant' },
        portraitIcon: '👁️',
        accentColor: '#c084fc',
        text: {
          en: '“My illuminated spreadsheets predict a 99.4% probability of your defeat. Step onto the red purge-grid and optimize my quarterly report.”',
          nl: '“Mijn verluchte spreadsheets voorspellen 99,4% kans op jullie nederlaag. Stap op het rode zuiveringsraster en optimaliseer mijn kwartaalrapport.”',
        },
      },
      {
        speaker: 'ais',
        speakerName: { en: 'Ais', nl: 'Ais' },
        portraitIcon: '🎨',
        accentColor: '#38bdf8',
        text: {
          en: '“Let’s see your precious algorithm calculate a 12-bounce Resonance pinball combo!”',
          nl: '“Eens kijken of je heilige algoritme een Resonantie-flippercombo van 12 stuiters kan berekenen!”',
        },
      },
    ],
  },
  6: {
    id: 'stage_6',
    title: {
      en: 'ACT III: CITADEL OF THE IRON CROWN',
      nl: 'AKTE III: CITADEL VAN DE IJZEREN KROON',
    },
    lines: [
      {
        speaker: 'harv',
        speakerName: { en: 'Harv', nl: 'Harv' },
        portraitIcon: '🏍️',
        accentColor: '#f59e0b',
        text: {
          en: '“We made it to the Citadel! Laser-moats and spiked iron pendulums—good news is, if we knock Royal Mecha-Guards into their own hazards, they fry twice as hard!”',
          nl: '“We zijn in de Citadel! Lasergrachten en ijzeren slingers—het goede nieuws is: als we de Koninklijke Mecha-Wachters in hun eigen vallen rammen, bakken ze dubbel zo hard!”',
        },
      },
    ],
  },
  8: {
    id: 'stage_8',
    title: {
      en: 'FINAL BOSS: THE SOVEREIGN ENGINE',
      nl: 'EINDBAAS: DE SOEVEREINE MOTOR',
    },
    lines: [
      {
        speaker: 'boss',
        speakerName: { en: 'The Sovereign Engine', nl: 'De Soevereine Motor' },
        portraitIcon: '⚙️',
        accentColor: '#f97316',
        text: {
          en: '“BEHOLD THE V-16 THRONE! ALL ROADS, ALL RUNES, ALL PIGMENTS BELONG TO THE CROWN! KNEEL BEFORE SIXTEEN CYLINDERS OF DIVINE RIGHT!”',
          nl: '“AANSCHOUW DE V-16 TROON! ALLE WEGEN, ALLE RUNEN, ALLE PIGMENTEN BEHOREN AAN DE KROON! KNIEL VOOR ZESTIEN CILINDERS VAN GODDELIJK RECHT!”',
        },
      },
      {
        speaker: 'ais',
        speakerName: { en: 'Ais', nl: 'Ais' },
        portraitIcon: '🎨',
        accentColor: '#38bdf8',
        text: {
          en: '“Break those Aegis Relay Pylons first so it can’t stack infinite armor—and brace for Phase 2 when its boiler hits half health!”',
          nl: '“Sloop eerst die Aegis-Relais Pylonen zodat hij geen eindeloos pantser stapelt—en zet je schrap voor Fase 2 op halve levenskracht!”',
        },
      },
      {
        speaker: 'harv',
        speakerName: { en: 'Harv', nl: 'Harv' },
        portraitIcon: '🏍️',
        accentColor: '#fbbf24',
        text: {
          en: '“Full throttle, partner. Let’s blow its pistons straight through the ceiling!”',
          nl: '“Vol gas, partner. Laten we die zuigers dwars door het plafond jagen!”',
        },
      },
    ],
  },
};
