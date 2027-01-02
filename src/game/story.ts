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
  // === NEW BIOME: THE SUNKEN FOUNDRY ===
  9: {
    id: 'stage_9',
    title: {
      en: 'NEW AREA: THE SUNKEN FOUNDRY',
      nl: 'NIEUW GEBIED: DE VERZONKEN GIETERIJ',
    },
    lines: [
      {
        speaker: 'harv',
        speakerName: { en: 'Harv', nl: 'Harv' },
        portraitIcon: '🔥',
        accentColor: '#f97316',
        text: {
          en: '“So THIS is where the Iron Crown casts replacement Sovereign Engines overnight! Smells like slag, ozone, and overtime violations.”',
          nl: '“Dus HIER giet de IJzeren Kroon elke nacht nieuwe Soevereine Motors! Ruikt naar slak, ozon en overtredingen van de arbeidswet.”',
        },
      },
      {
        speaker: 'ais',
        speakerName: { en: 'Ais', nl: 'Ais' },
        portraitIcon: '🎨',
        accentColor: '#38bdf8',
        text: {
          en: '“Careful around the molten slag channels—and knock those Iron Boiler-Hounds right into them!”',
          nl: '“Pas op voor de gesmolten slakkengrachten—en ram die IJzeren Ketelhonden er recht in!”',
        },
      },
    ],
  },
  11: {
    id: 'stage_11',
    title: {
      en: 'BOSS: THE CRUCIBLE COLOSSUS',
      nl: 'BAAS: DE SMELTKROES-KOLOS',
    },
    lines: [
      {
        speaker: 'boss',
        speakerName: { en: 'Crucible Colossus', nl: 'De Smeltkroes-Kolos' },
        portraitIcon: '🌋',
        accentColor: '#f97316',
        text: {
          en: '“INTRUDERS DETECTED IN SMELTER BAY SEVEN. MELTING IRON-STEED FOR RAW PIG IRON.”',
          nl: '“INDRINGERS GEDETECTEERD IN SMELTHAL ZEVEN. IJZERROS WORDT OMGEZET IN RUW GIETIJZER.”',
        },
      },
    ],
  },
  // === SECRET ACT IV: THE ASTRAL SCRIPTORIUM ===
  12: {
    id: 'stage_12',
    title: {
      en: 'SECRET ACT IV: THE ASTRAL SCRIPTORIUM',
      nl: 'GEHEIME AKTE IV: HET ASTRAAL SCRIPTORIUM',
    },
    lines: [
      {
        speaker: 'ais',
        speakerName: { en: 'Ais', nl: 'Ais' },
        portraitIcon: '🌌',
        accentColor: '#e879f9',
        text: {
          en: '“The Chromatic Key tore open the sky itself... Harv, we’re driving across the Royal Archive’s star-parchment! Every time we beat the Sovereign Engine, someone up here hits ‘Restore Backup’!”',
          nl: '“De Chromatische Sleutel scheurde de hemel zelf open... Harv, we rijden over het sterrenperkament van het Koninklijk Archief! Elke keer dat wij de Soevereine Motor verslaan, drukt iemand hierboven op ‘Back-up Herstellen’!”',
        },
      },
      {
        speaker: 'harv',
        speakerName: { en: 'Harv', nl: 'Harv' },
        portraitIcon: '🏍️',
        accentColor: '#fde047',
        text: {
          en: '“Then let’s go unplug the server room with a motorcycle.”',
          nl: '“Dan gaan we de serverruimte maar eens uitschakelen met een motorfiets.”',
        },
      },
    ],
  },
  14: {
    id: 'stage_14',
    title: {
      en: 'TRUE SECRET BOSS: THE ETERNAL ARCHIVIST',
      nl: 'WARE GEHEIME BAAS: DE EEUWIGE ARCHIVARIS',
    },
    lines: [
      {
        speaker: 'boss',
        speakerName: { en: 'The Eternal Archivist', nl: 'De Eeuwige Archivaris' },
        portraitIcon: '👁️',
        accentColor: '#e879f9',
        text: {
          en: '“Unscheduled anomalies! I have archived four hundred rebellions in neat leather binders. Prepare to be redacted from the timeline!”',
          nl: '“Ongeplande afwijkingen! Ik heb vierhonderd opstanden keurig in leren mappen gearchiveerd. Maak je klaar om uit de tijdlijn geschrapt te worden!”',
        },
      },
      {
        speaker: 'ais',
        speakerName: { en: 'Ais', nl: 'Ais' },
        portraitIcon: '🎨',
        accentColor: '#38bdf8',
        text: {
          en: '“Sorry, Archivist—permanent pigment doesn’t wash off parchment. Let’s end this loop for good, Harv!”',
          nl: '“Sorry, Archivaris—permanente verf wast niet van perkament. Laten we deze lus voorgoed breken, Harv!”',
        },
      },
    ],
  },
  // === SECRET RIFT MINI-BOSSES ===
  15: {
    id: 'stage_15',
    title: {
      en: 'SECRET RIFT: THE PHANTOM TOLL-COLLECTOR',
      nl: 'GEHEIME KLOOF: DE SPOOK-TOLINNER',
    },
    lines: [
      {
        speaker: 'boss',
        speakerName: { en: 'Phantom Toll-Collector', nl: 'De Spook-Tolinner' },
        portraitIcon: '👻',
        accentColor: '#e879f9',
        text: {
          en: '“YOU BOUNCED OFF THE MAP! PAY THE DIMENSIONAL TOLL OR FORFEIT YOUR CHROMATIC KEY!”',
          nl: '“JULLIE STUITERDEN VAN DE KAART AF! BETAAL DE DIMENSIONALE TOL OF VERLIES JE CHROMATISCHE SLEUTEL!”',
        },
      },
    ],
  },
  16: {
    id: 'stage_16',
    title: {
      en: 'SECRET RIFT: THE GLITCH-SCRIBE',
      nl: 'GEHEIME KLOOF: DE GLITCH-SCHRIJVER',
    },
    lines: [
      {
        speaker: 'boss',
        speakerName: { en: 'The Glitch-Scribe', nl: 'De Glitch-Schrijver' },
        portraitIcon: '👾',
        accentColor: '#e879f9',
        text: {
          en: '“ERR_404: CHIVALRY NOT FOUND. DEFEAT ME AND CLAIM THE KEY TO THE ASTRAL SCRIPTORIUM!”',
          nl: '“ERR_404: RIDDERLIJKHEID NIET GEVONDEN. VERSLA MIJ EN CLAIM DE SLEUTEL TOT HET ASTRAAL SCRIPTORIUM!”',
        },
      },
    ],
  },
  17: {
    id: 'stage_17',
    title: {
      en: 'SECRET RIFT: THE GILDED AUTOMATON',
      nl: 'GEHEIME KLOOF: DE VERGULDE AUTOMAAT',
    },
    lines: [
      {
        speaker: 'boss',
        speakerName: { en: 'The Gilded Automaton', nl: 'De Vergulde Automaat' },
        portraitIcon: '🏆',
        accentColor: '#fbbf24',
        text: {
          en: '“TRESPASSERS IN THE ROYAL VAULT! MY SOLID-GOLD PLATING WILL CRUSH YOUR REBELLION!”',
          nl: '“INDRINGERS IN DE KONINKLIJKE SCHATKAMER! MIJN MASSIEF GOUDEN PANTSER VERMORZELT JULLIE OPSTAND!”',
        },
      },
    ],
  },
  // === HIGHWAY TO HELL STORY CUT-INS ===
  18: {
    id: 'stage_18',
    title: {
      en: 'HELL ACT I: THE BRIMSTONE FREEWAY',
      nl: 'HEL AKTE I: DE ZWAVEL-SNELWEG',
    },
    lines: [
      {
        speaker: 'harv',
        speakerName: { en: 'Harv', nl: 'Harv' },
        portraitIcon: '🔥',
        accentColor: '#f97316',
        text: {
          en: '“Six lanes of molten cobblestone and zero speed limits. Okay, I’ll admit it—the Devil knows how to pave a freeway.”',
          nl: '“Zes rijstroken gloeiende kasseien en geen snelheidslimiet. Oké, ik geef het toe—de Duivel weet hoe je een snelweg aanlegt.”',
        },
      },
      {
        speaker: 'ais',
        speakerName: { en: 'Ais', nl: 'Ais' },
        portraitIcon: '🎨',
        accentColor: '#38bdf8',
        text: {
          en: '“Everything down here hits harder and faster, Harv! Clear all 3 Hell Acts to crack open Act IV: The Throne of Brimstone!”',
          nl: '“Alles hierbeneden slaat harder en sneller, Harv! Versla alle 3 Hel-Aktes om Akte IV: De Troon van Zwavel open te breken!”',
        },
      },
    ],
  },
  20: {
    id: 'stage_20',
    title: {
      en: 'HELL BOSS: CERBERUS, TRIPLE-PISTON HOUND',
      nl: 'HEL-BAAS: CERBERUS, DRIEZUIGER-HOND',
    },
    lines: [
      {
        speaker: 'boss',
        speakerName: { en: 'Cerberus', nl: 'Cerberus' },
        portraitIcon: '🐺',
        accentColor: '#ef4444',
        text: {
          en: '“*TRIPLE V-TWIN BARKING* — NO MORTAL IRON-STEED PASSES THE FIRST OFF-RAMP!”',
          nl: '“*DRIEDUBBEL V-TWIN GEBLAF* — GEEN STERFELIJK IJZERROS PASSEERT DE EERSTE AFRIT!”',
        },
      },
    ],
  },
  21: {
    id: 'stage_21',
    title: {
      en: 'HELL ACT II: THE OBSIDIAN TOLL-MAZE',
      nl: 'HEL AKTE II: HET OBSIDIAAN TOL-DOOLHOF',
    },
    lines: [
      {
        speaker: 'ais',
        speakerName: { en: 'Ais', nl: 'Ais' },
        portraitIcon: '🎨',
        accentColor: '#fbbf24',
        text: {
          en: '“Demon warp-portals and Fine-Print Contract Demons! Don’t sign anything—just bounce through their portals and paint their ledgers red!”',
          nl: '“Demonenportalen en Kleine-Lettertjes Demonen! Teken niets—stuiter door hun portalen en schilder hun boeken rood!”',
        },
      },
    ],
  },
  23: {
    id: 'stage_23',
    title: {
      en: 'HELL BOSS: MAMMON, WARDEN OF DEBTS',
      nl: 'HEL-BAAS: MAMMON, BEWAKER DER SCHULDEN',
    },
    lines: [
      {
        speaker: 'boss',
        speakerName: { en: 'Mammon', nl: 'Mammon' },
        portraitIcon: '💰',
        accentColor: '#fbbf24',
        text: {
          en: '“Your unpaid turnpike interest now totals 666 million Aether-Cogs. Please hold still for repossession.”',
          nl: '“Jullie achterstallige tolrente bedraagt nu 666 miljoen Ether-Tandwielen. Blijf even stilzitten voor inbeslagname.”',
        },
      },
    ],
  },
  24: {
    id: 'stage_24',
    title: {
      en: 'HELL ACT III: FURNACE OF NINE GEARS',
      nl: 'HEL AKTE III: OVEN VAN NEGEN TANDWIELEN',
    },
    lines: [
      {
        speaker: 'harv',
        speakerName: { en: 'Harv', nl: 'Harv' },
        portraitIcon: '🔥',
        accentColor: '#ef4444',
        text: {
          en: '“One more Infernal Engine between us and Lord Brimstone’s throne room. Keep those Resonance Combos roaring!”',
          nl: '“Nog één Hellevaart-Motor tussen ons en de troonzaal van Heer Zwavel. Houd die Resonantie-Combo’s loeiend!”',
        },
      },
    ],
  },
  26: {
    id: 'stage_26',
    title: {
      en: 'HELL BOSS: THE INFERNAL SIEGE-ENGINE',
      nl: 'HEL-BAAS: DE HELLEVAART-BELEGERINGSMOTOR',
    },
    lines: [
      {
        speaker: 'boss',
        speakerName: { en: 'Infernal Siege-Engine', nl: 'De Hellevaart-Belegeringsmotor' },
        portraitIcon: '🚂',
        accentColor: '#f97316',
        text: {
          en: '“THIRTY-TWO CYLINDERS OF ETERNAL DAMNATION! ALL ABOARD THE LAST STOP!”',
          nl: '“TWEEËNDERTIG CILINDERS VAN EEUWIGE VERDOEMENIS! INSTAPPEN VOOR DE EINDHALTE!”',
        },
      },
    ],
  },
  27: {
    id: 'stage_27',
    title: {
      en: 'HELL ACT IV: THRONE OF BRIMSTONE',
      nl: 'HEL AKTE IV: TROON VAN ZWAVEL',
    },
    lines: [
      {
        speaker: 'boss',
        speakerName: { en: 'Lord Brimstone — The Devil', nl: 'Heer Zwavel — De Duivel' },
        portraitIcon: '😈',
        accentColor: '#ef4444',
        text: {
          en: '“Well, well—you actually survived my three-act freeway! Fight past my velvet-rope bodyguards and come claim the grand prize in person!”',
          nl: '“Kijk nou eens—jullie hebben mijn snelweg van drie aktes echt overleefd! Vecht langs mijn uitsmijters en kom de hoofdprijs persoonlijk ophalen!”',
        },
      },
    ],
  },
  29: {
    id: 'stage_29',
    title: {
      en: 'ULTIMATE BOSS: LORD BRIMSTONE — THE DEVIL',
      nl: 'ULTIEME EINDBAAS: HEER ZWAVEL — DE DUIVEL',
    },
    lines: [
      {
        speaker: 'boss',
        speakerName: { en: 'Lord Brimstone — The Devil', nl: 'Heer Zwavel — De Duivel' },
        portraitIcon: '😈',
        accentColor: '#ef4444',
        text: {
          en: '“Welcome to the end of the Highway to Hell, kids! Beat ME—right here, right now—and I’ll hand over the pink slip to the Underworld itself. Lose, and Harv’s Iron-Steed becomes my new hood ornament!”',
          nl: '“Welkom aan het eind van de Snelweg naar de Hel, kinderen! Versla MIJ—hier en nu—en ik overhandig het eigendomsbewijs van de Onderwereld. Verlies, en Harvs IJzerros wordt mijn nieuwe motorkap-ornament!”',
        },
      },
      {
        speaker: 'harv',
        speakerName: { en: 'Harv', nl: 'Harv' },
        portraitIcon: '🏍️',
        accentColor: '#fbbf24',
        text: {
          en: '“Rev the engine, Ais. Let’s take the Devil’s pink slip and paint Hell every color of the spectrum!”',
          nl: '“Geef gas, Ais. Laten we het eigendomsbewijs van de Duivel pakken en de Hel in elke kleur van de regenboog schilderen!”',
        },
      },
    ],
  },
};

export const DEVIL_INVITATION_CUTSCENE: StorySequence = {
  id: 'devil_invitation',
  title: {
    en: '🔥 CUTSCENE: INVITATION TO THE HIGHWAY TO HELL',
    nl: '🔥 TUSSENSCÈNE: UITNODIGING VOOR DE SNELWEG NAAR DE HEL',
  },
  lines: [
    {
      speaker: 'narrator',
      speakerName: { en: 'The Astral Rupture', nl: 'De Astrale Scheur' },
      portraitIcon: '💥',
      accentColor: '#e879f9',
      text: {
        en: 'As The Eternal Archivist’s infinite Rune-Slate shatters into starlight, the arena floor splits open in a pillar of crimson-gold flames and the smell of 666-octane racing fuel...',
        nl: 'Terwijl de oneindige Rune-Lei van De Eeuwige Archivaris in sterrenlicht uiteenspat, splijt de arenavloer open in een zuil van karmozijngouden vlammen en de geur van 666-octaan racebrandstof...',
      },
    },
    {
      speaker: 'boss',
      speakerName: { en: 'Lord Brimstone — The Devil', nl: 'Heer Zwavel — De Duivel' },
      portraitIcon: '😈',
      accentColor: '#ef4444',
      text: {
        en: '“*Slow clap* Bravo! Bravo! Breaking that stodgy Archivist’s time-loop with a salvaged motorcycle and illegal paint? Pure art. I’m Lord Brimstone—and I own the real road beneath the realm.”',
        nl: '“*Langzaam applaus* Bravo! Bravo! De tijdlus van die saaie Archivaris breken met een motorfiets en illegale verf? Pure kunst. Ik ben Heer Zwavel—en ik bezit de échte snelweg onder het rijk.”',
      },
    },
    {
      speaker: 'boss',
      speakerName: { en: 'Lord Brimstone — The Devil', nl: 'Heer Zwavel — De Duivel' },
      portraitIcon: '🔥',
      accentColor: '#f97316',
      text: {
        en: '“Think you’ve peaked? Catch!” He flicks a blazing Brimstone Highway Pass onto Harv’s handlebars. “Come ride my HIGHWAY TO HELL—three brutal infernal acts. Survive them, and I’ll open Act IV so you can face ME for the real ending!”',
        nl: '“Denk je dat je al op je top zit? Vang!” Hij schiet een vlammende Zwavel-Snelwegpas op Harvs stuur. “Kom rijden op mijn SNELWEG NAAR DE HEL—drie meedogenloze helse aktes. Overleef ze, en ik open Akte IV zodat je tegen MIJ kunt vechten voor het ware einde!”',
      },
    },
    {
      speaker: 'ais',
      speakerName: { en: 'Ais', nl: 'Ais' },
      portraitIcon: '⚡',
      accentColor: '#fde047',
      text: {
        en: '“The Devil just challenged us to a road trip? Harv, tell me we’re taking the Highway to Hell!”',
        nl: '“De Duivel daagt ons net uit voor een roadtrip? Harv, zeg dat we de Snelweg naar de Hel nemen!”',
      },
    },
  ],
};

export const DEVIL_TRUE_FINAL_ENDING_CUTSCENE: StorySequence = {
  id: 'devil_final_ending',
  title: {
    en: '👑 TRUE & FINAL ENDING: LEGENDS OF THE INFINITE ROAD',
    nl: '👑 WARE & DEFINITIEVE EINDE: LEGENDEN VAN DE ONEINDIGE WEG',
  },
  lines: [
    {
      speaker: 'boss',
      speakerName: { en: 'Lord Brimstone — The Devil', nl: 'Heer Zwavel — De Duivel' },
      portraitIcon: '😈',
      accentColor: '#ef4444',
      text: {
        en: '“*Coughing rainbow smoke* Impossible... Nobody’s ever bank-shotted my Infernal Chopper into my own Brimstone Throne! Fine—a deal’s a deal. Take the pink slip, kids. Hell’s tolls are officially waived!”',
        nl: '“*Hoest regenboogrook op* Onmogelijk... Niemand heeft ooit mijn Helse Chopper tegen mijn eigen Zwaveltroon geketst! Goed—afspraak is afspraak. Pak het eigendomsbewijs, kinderen. De tol van de Hel is officieel afgeschaft!”',
      },
    },
    {
      speaker: 'harv',
      speakerName: { en: 'Harv — Piston Paladin', nl: 'Harv — Zuiger-Paladijn' },
      portraitIcon: '🏍️',
      accentColor: '#fbbf24',
      text: {
        en: '“From salvaged siege-scrap to beating the Iron Crown, the Eternal Archive, AND the Devil himself. Not a bad retirement plan for a washed-up squire.”',
        nl: '“Van schroot tot het verslaan van de IJzeren Kroon, het Eeuwige Archief ÉN de Duivel zelf. Geen slecht pensioenplan voor een afgeschreven schildknaap.”',
      },
    },
    {
      speaker: 'ais',
      speakerName: { en: 'Ais — Chromamancer', nl: 'Ais — Chromamant' },
      portraitIcon: '🎨',
      accentColor: '#38bdf8',
      text: {
        en: '“The realm is free, the pigments are unchained, and every highway from Cobblestone to Brimstone belongs to Harvais! Ready for one more lap, partner?”',
        nl: '“Het rijk is vrij, de pigmenten zijn ongeketend, en elke snelweg van Kassei tot Zwavel is van Harvais! Klaar voor nog één rondje, partner?”',
      },
    },
  ],
};

export const CYCLE_PROLOGUES: Record<number, StorySequence> = {
  0: PROLOGUE_STORY,
  1: {
    id: 'prologue_cycle_1',
    title: {
      en: 'CHRONICLE II: THE UNDER-CLOCK BLUEPRINT',
      nl: 'KRONIEK II: DE BLAUWDRUK VAN DE ONDERKLOK',
    },
    lines: [
      {
        speaker: 'narrator',
        speakerName: { en: 'Chronicle of Harvais — Cycle II', nl: 'Kroniek van Harvais — Cyclus II' },
        portraitIcon: '⏳',
        accentColor: '#fbbf24',
        text: {
          en: 'You shattered The Sovereign Engine once—yet by dawn, its V-16 roar echoed across the turnpike again. Inside its melted core, Harv pulled out a soot-stained map to The Sunken Foundry.',
          nl: 'Jullie verbrijzelden De Soevereine Motor al eens—toch klonk bij zonsopgang opnieuw zijn V-16 gebrul over de tolweg. Uit zijn gesmolten kern trok Harv een kaart naar De Verzonken Gieterij.',
        },
      },
      {
        speaker: 'ais',
        speakerName: { en: 'Ais', nl: 'Ais' },
        portraitIcon: '🌌',
        accentColor: '#e879f9',
        text: {
          en: '“Wait—there’s invisible ink in the margins! Secret Rift gates are opening on the World Map. If we beat a Secret Boss and grab a Chromatic Key, we can crack open whatever’s rebooting the Citadel!”',
          nl: '“Wacht—er staat onzichtbare inkt in de kantlijn! Geheime Kloof-poorten openen zich op de Wereldkaart. Als we een Geheime Baas verslaan en een Chromatische Sleutel pakken, kunnen we breken wat de Citadel steeds herstart!”',
        },
      },
    ],
  },
  2: {
    id: 'prologue_cycle_2',
    title: {
      en: 'CHRONICLE III: BREAKING THE ARCHIVE',
      nl: 'KRONIEK III: HET ARCHIEF BREKEN',
    },
    lines: [
      {
        speaker: 'narrator',
        speakerName: { en: 'Chronicle of Harvais — Cycle III', nl: 'Kroniek van Harvais — Cyclus III' },
        portraitIcon: '🌌',
        accentColor: '#e879f9',
        text: {
          en: 'Twice fallen, twice restored—now the veil is paper-thin. Hidden Side-Door Secret Rifts crack open along arena walls after battles: claim a Chromatic Key from a Secret Boss, then smash The Sovereign Engine to breach Secret Act IV (The Astral Scriptorium)!',
          nl: 'Tweemaal gevallen, tweemaal hersteld—nu is de sluier flinterdun. Verborgen Geheime Zijdeur-Kloven scheuren na gevechten open langs de arenamuur: pak een Chromatische Sleutel van een Geheime Baas en breek voorbij De Soevereine Motor naar Geheime Akte IV!',
        },
      },
      {
        speaker: 'harv',
        speakerName: { en: 'Harv', nl: 'Harv' },
        portraitIcon: '🏍️',
        accentColor: '#fde047',
        text: {
          en: '“Even the Toll-Booth Juggernaut recognizes my headlights now. Let’s ride straight past the Iron Crown and settle things with The Eternal Archivist!”',
          nl: '“Zelfs de Tolpoort-Kolos herkent mijn koplampen inmiddels. Laten we dwars door de IJzeren Kroon rijden en afrekenen met De Eeuwige Archivaris!”',
        },
      },
    ],
  },
};

export const CHARACTER_TUTORIALS: Record<'harv' | 'ais' | 'lil' | 'pea', StorySequence> = {
  harv: {
    id: 'char_tut_harv',
    title: {
      en: 'HERO GUIDE: HARV — THE PISTON PALADIN',
      nl: 'HELDENGIDS: HARV — DE ZUIGER-PALADIJN',
    },
    lines: [
      {
        speaker: 'harv',
        speakerName: { en: 'Harv — Heavy Bruiser', nl: 'Harv — Zware Rammer' },
        portraitIcon: '🏍️',
        accentColor: '#f59e0b',
        text: {
          en: 'PLAYSTYLE: Heavy mass & huge knockback! Harv deals damage scaling with his speed and leaves a blazing SCORCHED EXHAUST TRAIL that burns crossing enemies.',
          nl: 'SPEELSTIJL: Zware massa & enorme terugslag! Harvs schade schaalt met zijn snelheid en hij laat een brandend UITLAATSPOOR achter dat vijanden verschroeit.',
        },
      },
      {
        speaker: 'harv',
        speakerName: { en: 'Harv — Resonance Tip', nl: 'Harv — Resonantie-Tip' },
        portraitIcon: '⚡',
        accentColor: '#fde047',
        text: {
          en: 'RESONANCE COMBO: Charge the ⚡ meter by hitting enemies! Once full, slam Harv into your partner to billiard-launch them at 1.4×–1.55× speed with a massive shockwave!',
          nl: 'RESONANTIE-COMBO: Laad de ⚡ meter door vijanden te raken! Vol? Ram Harv tegen je partner om die met 1,4×–1,55× snelheid en een enorme schokgolf af te schieten!',
        },
      },
    ],
  },
  ais: {
    id: 'char_tut_ais',
    title: {
      en: 'HERO GUIDE: AIS — THE CHROMAMANCER',
      nl: 'HELDENGIDS: AIS — DE CHROMAMANT',
    },
    lines: [
      {
        speaker: 'ais',
        speakerName: { en: 'Ais — Pigment Tactician', nl: 'Ais — Pigment-Tacticus' },
        portraitIcon: '🎨',
        accentColor: '#38bdf8',
        text: {
          en: 'PLAYSTYLE: Fast ricochets & VOLATILE PIGMENTS! Choose your active Pigment on the bottom bar (Crimson explodes, Cobalt chains lightning, Amber boosts speed & shield). Hitting an already painted foe detonates it!',
          nl: 'SPEELSTIJL: Snelle stuiters & VLUCHTIGE PIGMENTEN! Kies onderaan je Pigment (Karmozijn explodeert, Kobalt schiet bliksem, Barnsteen geeft snelheid & schild). Een geverfde vijand opnieuw raken laat het afgaan!',
        },
      },
      {
        speaker: 'ais',
        speakerName: { en: 'Ais — Resonance Tip', nl: 'Ais — Resonantie-Tip' },
        portraitIcon: '⚡',
        accentColor: '#fde047',
        text: {
          en: 'RESONANCE COMBO: When ⚡ Resonance is READY, bounce Ais into your partner to coat them in her active Pigment + give them a momentum surge!',
          nl: 'RESONANTIE-COMBO: Als ⚡ Resonantie KLAAR is, stuiter Ais tegen je partner om ze onder te smeren met haar actieve Pigment + extra vaart te geven!',
        },
      },
    ],
  },
  lil: {
    id: 'char_tut_lil',
    title: {
      en: 'NEW HERO TUTORIAL: LIL — THE FERAL FOXLET!',
      nl: 'NIEUWE HELD TUTORIAL: LIL — HET WILDE VOSJE!',
    },
    lines: [
      {
        speaker: 'lil',
        speakerName: { en: 'Lil — The Feral Foxlet', nl: 'Lil — Het Wilde Vosje' },
        portraitIcon: '🦊',
        accentColor: '#fb923c',
        text: {
          en: '“Yip!! Watch out—I’m Lil!” Lil is the fastest, nimblest hero on the board (13 max bounces!). Every impact slices enemies with FERAL BLEED stacks that deal damage every turn!',
          nl: '“Jip!! Pas op—ik ben Lil!” Lil is de snelste en wendbaarste held op het bord (13 max stuiters!). Elke treffer deelt WILDE BLOEDING uit die elke beurt schade doet!',
        },
      },
      {
        speaker: 'lil',
        speakerName: { en: 'Lil — Feral Stances & Resonance', nl: 'Lil — Houdingen & Resonantie' },
        portraitIcon: '🔥',
        accentColor: '#fde047',
        text: {
          en: 'SWITCH STANCES on the bottom bar: 🐾 Pounce (+Crit & Double-Claw), 🔥 Foxfire (Ember Burst on bounces), or 🌙 Howl (Applies Bleed AoE). When ⚡ Resonance is READY: Partner hitting Lil fires a 1.55× FOXFIRE RICOCHET; Lil hitting Partner triggers FERAL FRENZY!',
          nl: 'WISSEL HOUDING onderaan: 🐾 Bespring (+Krit & Dubbele Klauw), 🔥 Vossenvuur (Vonken bij stuiters), of 🌙 Gehuil (Bloeding in gebied). Bij ⚡ Resonantie: Partner → Lil vuurt een 1,55× VOSSENVUUR-STUITER; Lil → Partner geeft WILDE RAZERNIJ!',
        },
      },
    ],
  },
  pea: {
    id: 'char_tut_pea',
    title: {
      en: 'SPECIAL COMPANION TUTORIAL: PEA THE PEANUT!',
      nl: 'SPECIALE METGEZEL TUTORIAL: PEA DE PINDA!',
    },
    lines: [
      {
        speaker: 'pea',
        speakerName: { en: 'Pea — Peanut Sidekick', nl: 'Pea — Pinda-Metgezel' },
        portraitIcon: '🥜',
        accentColor: '#facc15',
        text: {
          en: 'HOW PEA WORKS: Pea joins your duo as a 3rd friendly token! Pea NEVER launches itself and never steals your turn—instead, Pea TELEPORTS to a new tactical spot every turn!',
          nl: 'ZO WERKT PEA: Pea komt als 3e vriendelijke pion op het bord! Pea lanceert zichzelf NOOIT en pakt je beurt niet af—in plaats daarvan TELEPORTEERT Pea elke beurt naar een nieuwe plek!',
        },
      },
      {
        speaker: 'pea',
        speakerName: { en: 'Pea — Peanut Super-Bounce & Twin-Shell Pod!', nl: 'Pea — Pinda Super-Stuiter & Dubbele Dop!' },
        portraitIcon: '⚡',
        accentColor: '#86efac',
        text: {
          en: 'BOUNCE OFF PEA for a HUGE BOOST: +45% Speed, +2 Free Bounces, +1 ⚡ Resonance Charge, +40% Next-Hit Damage, +6 Shield, and flying Nut-Shell Shards! Look for the special TWIN-SHELL PEANUT POD relic in drafts to MULTIPLY Pea up to 4 Peas on the board at once!',
          nl: 'STUITER TEGEN PEA voor een ENORME BOOST: +45% Snelheid, +2 Gratis Stuiters, +1 ⚡ Resonantie-lading, +40% Schade, +6 Schild en vliegende Nootscherven! Zoek het speciale DUBBELE PINDADOP-reliek om Pea te VERMENIGVULDIGEN tot 4 Pea’s tegelijk!',
        },
      },
    ],
  },
};

export function getPrologueForVictories(victories: number): StorySequence {
  if (victories >= 2) return CYCLE_PROLOGUES[2];
  if (victories === 1) return CYCLE_PROLOGUES[1];
  return CYCLE_PROLOGUES[0];
}

export function getVictoryEpilogue(
  victoriesAfterWin: number,
  defeatedSecretArchivist: boolean,
  worldMode: 'realm' | 'hell' | 'endless' = 'realm',
  defeatedDevil = false
): Record<'en' | 'nl', { title: string; body: string }> {
  if (defeatedDevil) {
    return {
      en: {
        title: 'TRUE & FINAL ENDING: MASTERS OF HEAVEN, REALM & HELL',
        body: 'Lord Brimstone’s pink slip flutters from Harv’s mirror as Ais paints a golden sunrise across the Brimstone Freeway. You conquered the Iron Crown, shattered the Eternal Archive, and outran the Devil himself. The Devil’s Pink Slip relic is now unlocked in the Forge!',
      },
      nl: {
        title: 'WARE & DEFINITIEVE EINDE: MEESTERS VAN RIJK & HEL',
        body: 'Heer Zwavels eigendomsbewijs wappert aan Harvs spiegel terwijl Ais een gouden zonsopgang over de Zwavel-Snelweg schildert. Jullie veroverden de IJzeren Kroon, braken het Eeuwige Archief en waren de Duivel zelf te slim af!',
      },
    };
  }
  if (worldMode === 'hell') {
    return {
      en: {
        title: 'HELL ACTS I–III CONQUERED — ACT IV: THRONE OF BRIMSTONE UNLOCKED!',
        body: 'The 32-cylinder Infernal Siege-Engine collapses into glowing slag! Lord Brimstone’s velvet rope drops—on your next Highway to Hell run, HELL ACT IV (THRONE OF BRIMSTONE) opens right after Act III so you can challenge THE DEVIL himself!',
      },
      nl: {
        title: 'HEL AKTES I–III VERSLAGEN — AKTE IV: TROON VAN ZWAVEL VRIJGESPEELD!',
        body: 'De 32-cilinder Hellevaart-Belegeringsmotor stort in elkaar! Het koord van Heer Zwavel valt—vanaf nu opent HEL AKTE IV (TROON VAN ZWAVEL) direct na Akte III zodat je DE DUIVEL zelf kunt uitdagen!',
      },
    };
  }
  if (defeatedSecretArchivist) {
    return {
      en: {
        title: 'ASTRAL LOOP BROKEN — 🔥 HIGHWAY TO HELL UNLOCKED!',
        body: 'The Eternal Archivist’s infinite Rune-Slate shatters—and out of the flames steps Lord Brimstone himself! You can now toggle 🔥 HIGHWAY TO HELL on the Title Screen to tackle the brutal 3-Act Infernal World and unlock the final battle against THE DEVIL!',
      },
      nl: {
        title: 'ASTRALE LUS VERBROKEN — 🔥 SNELWEG NAAR DE HEL VRIJGESPEELD!',
        body: 'De oneindige Rune-Lei van De Eeuwige Archivaris spat uiteen—en uit de vlammen stapt Heer Zwavel zelf! Je kunt nu 🔥 SNELWEG NAAR DE HEL kiezen op het Titelscherm voor de keiharde 3-Akte Helwereld en het eindgevecht tegen DE DUIVEL!',
      },
    };
  }
  if (victoriesAfterWin === 1) {
    return {
      en: {
        title: 'CHRONICLE I COMPLETE — A SECRET STIRS...',
        body: 'The Sovereign Engine collapses in a shower of sparks—but amidst its scorched pistons, Ais discovers a glowing blueprint pointing toward THE SUNKEN FOUNDRY and hidden SECRET RIFTS. Play Cycle II to uncover who keeps rebuilding the Iron Crown!',
      },
      nl: {
        title: 'KRONIEK I VOLTOOID — EEN GEHEIM ONTWAAKT...',
        body: 'De Soevereine Motor stort in een regen van vonken in elkaar—maar tussen de verschroeide zuigers vindt Ais een gloeiende blauwdruk naar DE VERZONKEN GIETERIJ en verborgen GEHEIME KLOVEN. Speel Cyclus II om te ontdekken wie de IJzeren Kroon steeds herbouwt!',
      },
    };
  }
  return {
    en: {
      title: `CHRONICLE ${victoriesAfterWin} COMPLETE — THE ASTRAL GATE HUMS`,
      body: 'Once more the Iron Crown falls! Watch the arena side walls after mid-act battles for a flickering Secret Rift—defeat its Secret Boss for a Chromatic Key to breach SECRET ACT IV: THE ASTRAL SCRIPTORIUM and face The Eternal Archivist!',
    },
    nl: {
      title: `KRONIEK ${victoriesAfterWin} VOLTOOID — DE ASTRALE POORT ZOEMT`,
      body: 'Opnieuw valt de IJzeren Kroon! Let na gevechten op flikkerende Geheime Zijdeur-Kloven in de arenamuur—versla de Geheime Baas voor een Chromatische Sleutel om GEHEIME AKTE IV: HET ASTRAAL SCRIPTORIUM binnen te dringen!',
    },
  };
}
