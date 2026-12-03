export type ProduceId =
  | "tomato"
  | "cucumber"
  | "greens"
  | "pepper"
  | "eggplant"
  | "strawberry";

export type FarmId = "zangiota" | "qibray" | "boston" | "chinoz" | "parkent";

export const formatNumber = (value: number): string =>
  Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");

export type MarketRow = {
  id: ProduceId;
  farm: string;
  distance: number;
  basePrice: number;
  baseStock: number;
};

export const MARKET_ROWS: MarketRow[] = [
  { id: "tomato", farm: "Zangiota Agro", distance: 18, basePrice: 12500, baseStock: 340 },
  { id: "cucumber", farm: "Qibray Ferma", distance: 24, basePrice: 9800, baseStock: 210 },
  { id: "greens", farm: "Bo'ston Green", distance: 31, basePrice: 4500, baseStock: 120 },
  { id: "pepper", farm: "Chinoz Tomorqa", distance: 46, basePrice: 14200, baseStock: 95 },
  { id: "eggplant", farm: "Parkent Hills", distance: 52, basePrice: 11000, baseStock: 160 },
  { id: "strawberry", farm: "Zangiota Agro", distance: 18, basePrice: 28000, baseStock: 42 },
];

export const SPOTLIGHT: ProduceId = "tomato";

export type Farm = {
  id: FarmId;
  name: string;
  area: string;
  distanceKm: number;
  rating: number;
  produce: ProduceId[];
  x: number;
  y: number;
};

export const FARMS: Farm[] = [
  {
    id: "zangiota",
    name: "Zangiota Agro",
    area: "Zangiota tumani",
    distanceKm: 18,
    rating: 4.9,
    produce: ["tomato", "strawberry", "cucumber"],
    x: 192,
    y: 302,
  },
  {
    id: "qibray",
    name: "Qibray Ferma",
    area: "Qibray tumani",
    distanceKm: 24,
    rating: 4.8,
    produce: ["cucumber", "greens", "tomato"],
    x: 402,
    y: 150,
  },
  {
    id: "boston",
    name: "Bo'ston Green",
    area: "Bo'stonliq tumani",
    distanceKm: 31,
    rating: 4.7,
    produce: ["greens", "cucumber", "pepper"],
    x: 616,
    y: 296,
  },
  {
    id: "chinoz",
    name: "Chinoz Tomorqa",
    area: "Chinoz tumani",
    distanceKm: 46,
    rating: 4.6,
    produce: ["pepper", "eggplant", "tomato"],
    x: 286,
    y: 424,
  },
  {
    id: "parkent",
    name: "Parkent Hills",
    area: "Parkent tumani",
    distanceKm: 52,
    rating: 4.9,
    produce: ["eggplant", "greens", "tomato"],
    x: 566,
    y: 132,
  },
];

export const KITCHEN_POINT = { x: 430, y: 330 };
