// Lantern Tide tuning: the view, the four fishing spots, the shape of a day,
// and every number the cast, the bite and the fight are balanced on.

export const VIEW = { width: 1280, height: 720, waterline: 402, pierY: 392 };

export const DAY = {
  startHour: 6,
  endHour: 22,
  secondsPerHour: 46,          // a full harbour day in about twelve minutes
  goalLadder: [60, 110, 180, 280, 420, 620, 900], // coins of fish per day, rung by rung
};

// Daylight phases drive the sky, the lanterns and which fish are feeding.
export const PHASES = [
  { id: 'dawn',   name: 'Dawn',        from: 6,  to: 8.5,  sky: ['#2c3e63', '#7d6a8f', '#e8a37c'], water: ['#274b63', '#16324a'], sun: 0.12, lantern: 0.85 },
  { id: 'morning',name: 'Morning',     from: 8.5,to: 12,   sky: ['#3f7fb8', '#8fc3dd', '#dcefe8'], water: ['#2e6b7e', '#1a4557'], sun: 0.55, lantern: 0.1 },
  { id: 'noon',   name: 'Midday',      from: 12, to: 16,   sky: ['#2f6fb4', '#7fb6d9', '#cfe8dd'], water: ['#2b6a7a', '#174254'], sun: 0.92, lantern: 0 },
  { id: 'golden', name: 'Golden hour', from: 16, to: 18.5, sky: ['#4a4a7d', '#c96f5e', '#f2b879'], water: ['#3a5a6e', '#1e3a4e'], sun: 0.3,  lantern: 0.45 },
  { id: 'dusk',   name: 'Dusk',        from: 18.5,to: 20,  sky: ['#232a52', '#6e4a6e', '#d98a63'], water: ['#243f57', '#142a3e'], sun: 0.06, lantern: 1 },
  { id: 'night',  name: 'Lantern night',from: 20,to: 22,   sky: ['#0a1226', '#16233f', '#24365a'], water: ['#16283e', '#0b1a2c'], sun: 0,    lantern: 1 },
];

export function phaseAt(hour) {
  for (const phase of PHASES) if (hour >= phase.from && hour < phase.to) return phase;
  return PHASES[PHASES.length - 1];
}

// Four waters, four tempers. Depth decides how far a cast must travel and which
// species live there; each spot paints its own shore behind the pier.
export const SPOTS = [
  {
    id: 'pier', name: 'Lantern Pier', key: '1', depth: 4, castBonus: 0,
    blurb: 'Shallow, friendly, full of panfish. The lanterns keep it honest.',
    shore: 'pier', tint: '#f2b879',
  },
  {
    id: 'marsh', name: 'Reed Marsh', key: '2', depth: 7, castBonus: 0.06,
    blurb: 'Slow green water. Eels and catfish nose through the reeds.',
    shore: 'marsh', tint: '#9fc98a',
  },
  {
    id: 'rocks', name: 'Rocky Point', key: '3', depth: 12, castBonus: 0.12,
    blurb: 'Deep drop-off past the breakwater. Heavy fish, hard fights.',
    shore: 'rocks', tint: '#a8c4dd',
  },
  {
    id: 'cove', name: 'Moonlit Cove', key: '4', depth: 9, castBonus: 0.09,
    blurb: 'Quiet water under the lighthouse. Best after the lanterns light.',
    shore: 'cove', tint: '#c9b8e8',
  },
];

export const FIGHT = {
  hookWindowBase: 0.85,        // seconds to strike once the bobber plunges
  hookWindowPerRarity: -0.07,  // rarer fish give you less time
  reelRate: 26,                // metres of line recovered per second, before gear
  surgeTension: 34,            // tension gained per second reeling into a surge
  restTension: 9,
  tensionCooling: 30,          // tension shed per second with the reel eased off
  strainRate: 0.55,            // line strain per second while tension is in the red
  strainRecovery: 0.12,
  leanRelief: 13,              // tension relief for leaning the right way
};

export const ECONOMY = {
  startCoins: 25,
  creelBase: 6,                // fish you can carry before you must sell
  recordBonus: 1.5,            // a personal-record fish sells for half again
};

export const WEATHERS = [
  { id: 'calm',   name: 'Calm',        biteSpeed: 1,    weight: 5 },
  { id: 'breeze', name: 'Sea breeze',  biteSpeed: 1.15, weight: 3 },
  { id: 'rain',   name: 'Soft rain',   biteSpeed: 1.45, weight: 2 },
  { id: 'glass',  name: 'Glassy calm', biteSpeed: 0.8,  weight: 2 },
];
