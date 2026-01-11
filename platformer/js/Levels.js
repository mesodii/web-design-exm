export const LEVELS = [
  {
    name: "Level 1",
    worldWidth: 2400,
    worldHeight: 1200,
    spawn: { x: 140, y: 220 },
    portal: { x: 2200, y: 340, w: 78, h: 78 },
    platforms: [
      { x: 0, y: 460, w: 520, h: 26, kind: "steel" },
      { x: 560, y: 410, w: 220, h: 22, kind: "glass" },
      { x: 830, y: 360, w: 220, h: 22, kind: "steel" },
      { x: 1100, y: 320, w: 240, h: 24, kind: "moss" },
      { x: 1400, y: 380, w: 240, h: 24, kind: "steel" },
      { x: 1700, y: 440, w: 260, h: 24, kind: "glass" },
      { x: 2050, y: 410, w: 260, h: 26, kind: "steel" },

      // ground safety
      { x: 0, y: 520, w: 2400, h: 60, kind: "steel" }
    ],
    coins: [
      { x: 600, y: 360 },
      { x: 660, y: 360 },
      { x: 900, y: 310 },
      { x: 1180, y: 270 },
      { x: 1480, y: 330 },
      { x: 1760, y: 390 },
      { x: 2120, y: 360 }
    ],
    spikes: [
      { x: 760, y: 498, w: 120, h: 22 },
      { x: 1330, y: 498, w: 140, h: 22 },
      { x: 1960, y: 498, w: 120, h: 22 }
    ],
    drones: [
      { x: 980, y: 260, w: 44, h: 28, range: 140, speed: 120 },
      { x: 1600, y: 300, w: 44, h: 28, range: 180, speed: 135 }
    ]
  },

  {
    name: "Level 2",
    worldWidth: 2600,
    worldHeight: 1200,
    spawn: { x: 140, y: 200 },
    portal: { x: 2380, y: 250, w: 78, h: 78 },
    platforms: [
      { x: 0, y: 470, w: 520, h: 26, kind: "glass" },
      { x: 560, y: 420, w: 220, h: 22, kind: "steel" },
      { x: 820, y: 370, w: 180, h: 22, kind: "moss" },
      { x: 1040, y: 320, w: 180, h: 22, kind: "steel" },
      { x: 1250, y: 270, w: 190, h: 22, kind: "glass" },
      { x: 1480, y: 320, w: 200, h: 22, kind: "steel" },
      { x: 1730, y: 360, w: 210, h: 22, kind: "moss" },
      { x: 1980, y: 310, w: 220, h: 22, kind: "steel" },
      { x: 2240, y: 280, w: 240, h: 24, kind: "glass" },

      { x: 0, y: 520, w: 2600, h: 60, kind: "steel" }
    ],
    coins: [
      { x: 600, y: 370 },
      { x: 860, y: 320 },
      { x: 1080, y: 270 },
      { x: 1290, y: 220 },
      { x: 1520, y: 270 },
      { x: 1760, y: 310 },
      { x: 2020, y: 260 },
      { x: 2300, y: 230 }
    ],
    spikes: [
      { x: 720, y: 498, w: 160, h: 22 },
      { x: 1460, y: 498, w: 160, h: 22 },
      { x: 2140, y: 498, w: 180, h: 22 }
    ],
    drones: [
      { x: 920, y: 240, w: 44, h: 28, range: 200, speed: 150 },
      { x: 1900, y: 230, w: 44, h: 28, range: 240, speed: 165 }
    ]
  }
];
