import type { WorldEventDef } from './types';

export const WORLD_EVENTS: WorldEventDef[] = [
  {
    id: 'greasy_alchemist',
    icon: '⚗️',
    title: {
      en: 'The Greasy Alchemist’s Cart',
      nl: 'De Vettige Alchemistenkar',
    },
    body: {
      en: 'A hooded tinker waves you down beside a smoking wagon filled with glowing rune-coolant and forbidden pigment jars. “One sip for your engine, or one dip for your wheels—no refunds!”',
      nl: 'Een gekapte ketellapper wenkt jullie bij een rokende kar vol gloeiende rune-koelvloeistof en verboden verfpotjes. “Eén slok voor je motor, of één doop voor je wielen—geen restitutie!”',
    },
    choices: [
      {
        id: 'drink_coolant',
        label: { en: 'Drink Rune-Coolant', nl: 'Drink Rune-Koelvloeistof' },
        hint: { en: '+10 Max HP & Heal 35% HP', nl: '+10 Max HP & Genees 35% HP' },
      },
      {
        id: 'dip_tires',
        label: { en: 'Dip Tires in Volatile Vat', nl: 'Doop Banden in Vluchtig Vat' },
        hint: { en: 'Gain a random Rare Skill • Lose 12 HP', nl: 'Krijg een willekeurig Zeldzaam Reliek • Verlies 12 HP' },
      },
      {
        id: 'salvage_cart',
        label: { en: 'Trade Scrap Parts', nl: 'Ruil Schrootonderdelen' },
        hint: { en: '+35 Aether-Cogs', nl: '+35 Ether-Tandwielen' },
      },
    ],
  },
  {
    id: 'wax_seal_notary',
    icon: '📜',
    title: {
      en: 'Wandering Wax-Seal Notary',
      nl: 'De Rondreizende Lakzegel-Notaris',
    },
    body: {
      en: 'An exhausted guild clerk sits atop a brass typewriter-mule. “For a modest processing fee, I can legally duplicate one of your relics—or stamp you an illegal bypass shield.”',
      nl: 'Een uitgeputte gildeklerk zit op een koperen schrijfmachine-muilezel. “Voor een bescheiden bedrag dupliceer ik legaal een van jullie relieken—of stempel ik een illegaal omzeilings-schild.”',
    },
    choices: [
      {
        id: 'duplicate_skill',
        label: { en: 'Notarize & Duplicate Relic', nl: 'Notariseer & Dupliceer Reliek' },
        hint: { en: 'Cost 25 ⚙ • Upgrade 1 owned Skill (+1 stack)', nl: 'Kost 25 ⚙ • Upgrade 1 eigen Reliek (+1 stapel)' },
        costCogs: 25,
      },
      {
        id: 'forge_pass',
        label: { en: 'Stamp Emergency Aegis', nl: 'Stempel Nood-Aegis' },
        hint: { en: '+22 Shield next fight & +1 Draft Reroll', nl: '+22 Schild in volgend gevecht & +1 Reroll' },
      },
      {
        id: 'politely_leave',
        label: { en: 'Collect Unclaimed Stamps', nl: 'Raap Ongebruikte Zegels Op' },
        hint: { en: '+20 Aether-Cogs', nl: '+20 Ether-Tandwielen' },
      },
    ],
  },
  {
    id: 'siege_wreck',
    icon: '🔥',
    title: {
      en: 'Derelict Siege-Engine Wreck',
      nl: 'Verlaten Belegeringswrak',
    },
    body: {
      en: 'Half-buried in cobblestones lies a smoking Mk-IV Royal Battering Bike. Its rune-pistons are still humming at dangerous RPMs.',
      nl: 'Half begraven in de kasseien ligt een rokende Mk-IV Koninklijke Stormram-Motor. De rune-zuigers brommen nog op gevaarlijk hoge toeren.',
    },
    choices: [
      {
        id: 'strip_pistons',
        label: { en: 'Rip Out the Hot Pistons', nl: 'Trek de Hete Zuigers Eruit' },
        hint: { en: 'Draft a bonus 1-of-3 Skill • Take 14 HP burn', nl: 'Kies direct 1-uit-3 Reliek • 14 HP brandschade' },
      },
      {
        id: 'harvest_cogs',
        label: { en: 'Strip the Gearbox Safely', nl: 'Demonteer de Tandwielkast Veilig' },
        hint: { en: '+40 Aether-Cogs', nl: '+40 Ether-Tandwielen' },
      },
      {
        id: 'patch_armor',
        label: { en: 'Weld Spare Plating to Harv', nl: 'Las Reserveplaten op Harv' },
        hint: { en: 'Heal 28 HP & +12 Shield', nl: 'Genees 28 HP & +12 Schild' },
      },
    ],
  },
  {
    id: 'gambling_den',
    icon: '🎲',
    title: {
      en: 'The Illuminated Gambling Den',
      nl: 'Het Verluchte Gokhol',
    },
    body: {
      en: 'Two off-duty Steam-Goblins rattle glowing icosahedral Rune-Dice on an overturned shield. “Double or nothing, paladin! Even odds—mostly!”',
      nl: 'Twee Stoom-Goblins buiten dienst rammelen met gloeiende Rune-Dobbelstenen op een omgekeerd schild. “Alles of niets, paladijn! Eerlijke kansen—meestal!”',
    },
    choices: [
      {
        id: 'high_stakes',
        label: { en: 'Roll the Rune-Dice (65% Win)', nl: 'Gooi de Rune-Dobbelstenen (65% Kans)' },
        hint: { en: 'Wager 20 ⚙ • Win +65 ⚙ & a Rare Skill!', nl: 'Inzet 20 ⚙ • Win +65 ⚙ & een Zeldzaam Reliek!' },
        costCogs: 20,
      },
      {
        id: 'safe_tip',
        label: { en: 'Collect Spectator Coins', nl: 'Vang Kijkers-Tandwielen' },
        hint: { en: '+18 Aether-Cogs, zero risk', nl: '+18 Ether-Tandwielen, nul risico' },
      },
    ],
  },
  {
    id: 'rogue_scribe_vat',
    icon: '🎨',
    title: {
      en: 'Rogue Scribe’s Pigment Vat',
      nl: 'Het Pigmentvat van de Rebel',
    },
    body: {
      en: 'Ais spots a hidden cellar brimming with unmixed primordial ink. “This stuff bends gravity AND voided my apprenticeship warranty. Want to drink in the fumes?”',
      nl: 'Ais ontdekt een verborgen kelder vol ongemengde oer-inkt. “Dit spul buigt zwaartekracht én deed mijn leerlingcontract ontploffen. Zin om te experimenteren?”',
    },
    choices: [
      {
        id: 'immerse_palette',
        label: { en: 'Absorb Primordial Ink', nl: 'Absorbeer Oer-Inkt' },
        hint: { en: 'Gain a random Synergy/Ais Skill • Lose 10 HP', nl: 'Krijg een willekeurig Synergie/Ais Reliek • Verlies 10 HP' },
      },
      {
        id: 'bottle_ink',
        label: { en: 'Bottle & Sell to Smugglers', nl: 'Bottel & Verkoop aan Smokkelaars' },
        hint: { en: '+32 Aether-Cogs', nl: '+32 Ether-Tandwielen' },
      },
      {
        id: 'wash_wounds',
        label: { en: 'Distill Soothing Salve', nl: 'Distilleer Verzachtende Zalf' },
        hint: { en: 'Heal 30 HP', nl: 'Genees 30 HP' },
      },
    ],
  },
  {
    id: 'shrine_ricochet',
    icon: '✨',
    title: {
      en: 'Shrine of the First Ricochet',
      nl: 'Heiligdom van de Eerste Stuiter',
    },
    body: {
      en: 'A marble billiard-pillar hums with kinetic blessings in the middle of the road. An inscription reads: “Strike hard, rebound harder.”',
      nl: 'Een marmeren biljart-pilaar zoemt van kinetische zegeningen midden op de weg. De inscriptie luidt: “Sla hard, stuiter nog harder terug.”',
    },
    choices: [
      {
        id: 'pray_momentum',
        label: { en: 'Swear the Ricochet Oath', nl: 'Zweer de Stuiter-Eed' },
        hint: { en: 'Draft a Rare/Legendary Relic • Lose 14 HP', nl: 'Kies een Zeldzaam/Legendarisch Reliek • Verlies 14 HP' },
      },
      {
        id: 'offer_cogs',
        label: { en: 'Leave an Aether Offering', nl: 'Breng een Ether-Offer' },
        hint: { en: 'Cost 15 ⚙ • Restore 100% Party HP!', nl: 'Kost 15 ⚙ • Herstel 100% Team-HP!' },
        costCogs: 15,
      },
    ],
  },
];

export function rollWorldEvent(usedIds: string[]): WorldEventDef {
  const fresh = WORLD_EVENTS.filter((e) => !usedIds.includes(e.id));
  const pool = fresh.length > 0 ? fresh : WORLD_EVENTS;
  return pool[Math.floor(Math.random() * pool.length)];
}
