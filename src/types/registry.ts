export type LanguageIndex = 0 | 1;
export type Translate = (spanish: string, english: string) => string;

export type Gift = {
  id: string;
  names: [string, string];
  descriptions: [string, string];
  imageUrl: string;
  price: number;
  initialQuantity: number;
  inventoryType: "UNLIMITED" | "LIMITED";
  quantity: number;
  isActive: boolean;
  isTestOnly: boolean;
  category: string;
  displayOrder: number;
};

export type GiftRecord = {
  giftId: string;
  giftName: [string, string];
  giverName: string;
  message: string;
  amount: number;
  status: "success" | "pending" | "failed";
  date: string;
};

export const starterGifts: Gift[] = [
  {
    id: "c000000000000000000000001",
    names: ["Vajilla artesanal", "Handmade dinnerware"],
    descriptions: ["Cerámica hecha a mano para nuestra mesa.", "Handmade ceramics for our table."],
    imageUrl: "/gifts.png",
    price: 85000,
    initialQuantity: 2,
    inventoryType: "LIMITED",
    quantity: 2,
    isActive: true,
    isTestOnly: false,
    category: "home",
    displayOrder: 1,
  },
  {
    id: "c000000000000000000000002",
    names: ["Cena para dos", "Dinner for two"],
    descriptions: [
      "Una noche para brindar y disfrutar sin apuro.",
      "An evening to toast and take our time.",
    ],
    imageUrl: "/gifts.png",
    price: 65000,
    initialQuantity: 0,
    inventoryType: "UNLIMITED",
    quantity: -1,
    isActive: true,
    isTestOnly: false,
    category: "experiences",
    displayOrder: 2,
  },
  {
    id: "c000000000000000000000003",
    names: ["Un paseo en el lago", "A day on the lake"],
    descriptions: [
      "Un recuerdo para nuestra luna de miel.",
      "A memory to bring home from our honeymoon.",
    ],
    imageUrl: "/gifts.png",
    price: 120000,
    initialQuantity: 0,
    inventoryType: "LIMITED",
    quantity: 0,
    isActive: true,
    isTestOnly: false,
    category: "experiences",
    displayOrder: 3,
  },
];
