import "dotenv/config";
import { createHash } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { giftImages } from "./gifts-images";

type GiftDefinition = {
  slug: string;
  nameEs: string;
  nameEn: string;
  descriptionEs: string;
  descriptionEn: string;
  price: number;
  currency: string;
  category: string;
  inventoryType: "UNLIMITED" | "UNLIMITED";
  initialQuantity: number | null;
  isActive: boolean;
  displayOrder: number;
};

type GiftDefinitionWithImage = GiftDefinition & { imageUrl: string; isTestOnly?: boolean };

const gifts: GiftDefinition[] = [
  {
    slug: "nuestros-rituales-de-cada-manana",
    nameEs: "Nuestros rituales de cada mañana",
    nameEn: "Our morning rituals",
    descriptionEs: "Para una cafetera, accesorios y muchos desayunos juntos.",
    descriptionEn: "For a coffee maker, accessories, and many breakfasts together.",
    price: 80000,
    currency: "ARS",
    category: "HOME",
    inventoryType: "UNLIMITED",
    initialQuantity: null,
    isActive: true,
    displayOrder: 1,
  },
  {
    slug: "televisor-samsung-80-para-el-novio",
    nameEs: "Un televisor Samsung de 80 pulgadas para el novio",
    nameEn: "An 80-inch Samsung TV for the groom",
    descriptionEs:
      "Porque la play se disfruta mejor cuando la pantalla ocupa toda la pared. ¡Ayudanos a cumplir este pequeño sueño tecnológico!",
    descriptionEn:
      "Because video games are better when the screen takes up the whole wall. Help us make this little tech dream come true!",
    price: 100000,
    currency: "ARS",
    category: "JOKES",
    inventoryType: "UNLIMITED",
    initialQuantity: null,
    isActive: true,
    displayOrder: 2,
  },
  {
    slug: "una-noche-de-cultura",
    nameEs: "Una noche de cultura",
    nameEn: "A night of culture",
    descriptionEs: "Teatro, recitales, espectáculos y nuevas experiencias.",
    descriptionEn: "Theater, concerts, shows, and new experiences.",
    price: 150000,
    currency: "ARS",
    category: "EXPERIENCES",
    inventoryType: "UNLIMITED",
    initialQuantity: null,
    isActive: true,
    displayOrder: 3,
  },
  {
    slug: "nuestra-historia-en-fotografias",
    nameEs: "Nuestra historia en fotografías",
    nameEn: "Our story in photographs",
    descriptionEs: "Un álbum de fotos para conservar nuestros recuerdos favoritos.",
    descriptionEn: "A photo album to keep our favorite memories.",
    price: 200000,
    currency: "ARS",
    category: "MEMORIES",
    inventoryType: "UNLIMITED",
    initialQuantity: null,
    isActive: true,
    displayOrder: 4,
  },
  {
    slug: "mesitas-de-noche-para-toda-la-vida",
    nameEs: "Mesitas de noche para toda la vida",
    nameEn: "Nightstands for a lifetime",
    descriptionEs: "Para acompañar nuestra cama y tener siempre a mano esos pequeños detalles de cada noche: un libro, una lámpara, el celular y, por supuesto, el despertador que seguramente vamos a ignorar.",
    descriptionEn: "To go alongside our bed and keep those little nightly essentials always within reach: a book, a lamp, a cell phone, and—of course—the alarm clock that we’ll almost certainly ignore.",
    price: 400000,
    currency: "ARS",
    category: "HOME",
    inventoryType: "UNLIMITED",
    initialQuantity: null,
    isActive: true,
    displayOrder: 5,
  },
  {
    slug: "nuestro-primer-sofa",
    nameEs: "Nuestro primer sofá",
    nameEn: "Our first sofa",
    descriptionEs:
      "Una contribución para ese lugar donde veremos películas, recibiremos visitas y probablemente nos quedaremos dormidos.",
    descriptionEn:
      "A contribution toward the place where we'll watch movies, welcome guests, and probably fall asleep.",
    price: 600000,
    currency: "ARS",
    category: "HOME",
    inventoryType: "UNLIMITED",
    initialQuantity: null,
    isActive: true,
    displayOrder: 6,
  },
  {
    slug: "nuestra-boda-para-siempre",
    nameEs: "Nuestra boda para siempre",
    nameEn: "Our wedding, forever",
    descriptionEs:
      "Para conservar cada abrazo, cada sonrisa y cada momento de nuestro gran día en fotografías y video.",
    descriptionEn: "To preserve every hug, smile, and moment of our big day in photos and video.",
    price: 800000,
    currency: "ARS",
    category: "MEMORIES",
    inventoryType: "UNLIMITED",
    initialQuantity: null,
    isActive: true,
    displayOrder: 7,
  },
  {
    slug: "una-cama-para-toda-la-vida",
    nameEs: "Una cama para toda la vida",
    nameEn: "A bed for a lifetime",
    descriptionEs: "Una contribución para nuestro futuro sommier y colchón.",
    descriptionEn: "A contribution toward our future bed frame and mattress.",
    price: 1200000,
    currency: "ARS",
    category: "HOME",
    inventoryType: "UNLIMITED",
    initialQuantity: null,
    isActive: true,
    displayOrder: 8,
  },
  {
    slug: "una-escapada-de-fin-de-semana",
    nameEs: "Una escapada de fin de semana",
    nameEn: "A weekend getaway",
    descriptionEs: "Dos noches para desconectarnos, descansar y disfrutar juntos.",
    descriptionEn: "Two nights to unplug, relax, and enjoy time together.",
    price: 1500000,
    currency: "ARS",
    category: "EXPERIENCES",
    inventoryType: "UNLIMITED",
    initialQuantity: null,
    isActive: true,
    displayOrder: 9,
  },
  {
    slug: "nuestra-luna-de-miel",
    nameEs: "Nuestra luna de miel",
    nameEn: "Our honeymoon",
    descriptionEs:
      "Una contribución para hacer posible nuestro viaje: pasajes, alojamiento, comidas, transporte y aventuras.",
    descriptionEn:
      "A contribution toward our trip: flights, accommodation, meals, transportation, and adventures.",
    price: 250000,
    currency: "ARS",
    category: "HONEYMOON",
    inventoryType: "UNLIMITED",
    initialQuantity: null,
    isActive: true,
    displayOrder: 10,
  },
];

const giftsWithImages: GiftDefinitionWithImage[] = gifts.map((gift) => {
  const imageUrl = giftImages[gift.slug];
  if (!imageUrl) throw new Error(`Missing image mapping for gift "${gift.slug}"`);
  return { ...gift, imageUrl };
});

const testGift: GiftDefinitionWithImage = {
  slug: "sandbox-one-peso",
  nameEs: "Regalo de prueba (ARS 1)",
  nameEn: "Test gift (ARS 1)",
  descriptionEs: "Artículo de prueba disponible únicamente en entornos no productivos.",
  descriptionEn: "Test item available only in non-production environments.",
  imageUrl: "/gifts.png",
  price: 1,
  currency: "ARS",
  category: "TESTING",
  inventoryType: "UNLIMITED",
  initialQuantity: null,
  isActive: true,
  isTestOnly: true,
  displayOrder: 0,
};

const giftsToSeed =
  process.env.NODE_ENV === "production" ? giftsWithImages : [...giftsWithImages, testGift];
const currentSeedGiftIds = new Set(giftsToSeed.map(({ slug }) => stableGiftId(slug)));
const retiredSeedGiftIds = Object.keys(giftImages)
  .map(stableGiftId)
  .filter((id) => !currentSeedGiftIds.has(id));

const legacyGiftIds = [
  "c000000000000000000000001",
  "c000000000000000000000002",
  "c000000000000000000000003",
];

function stableGiftId(slug: string) {
  const digest = createHash("sha256").update(`wedding-gift:${slug}`).digest("hex");
  return `c${digest.slice(0, 24)}`;
}

const prisma = new PrismaClient();

try {
  await prisma.$transaction(async (transaction) => {
    for (const { slug, initialQuantity, ...gift } of giftsToSeed) {
      const data = {
        ...gift,
        id: stableGiftId(slug),
        initialQuantity: initialQuantity ?? 0,
      };
      await transaction.gift.upsert({
        where: { id: data.id },
        create: data,
        update: data,
      });
    }

    await transaction.gift.updateMany({
      where: { id: { in: retiredSeedGiftIds } },
      data: { isActive: false },
    });

    await transaction.gift.deleteMany({
      where: {
        id: { in: legacyGiftIds },
        orders: { none: {} },
        reservations: { none: {} },
      },
    });
    await transaction.gift.updateMany({
      where: { id: { in: legacyGiftIds } },
      data: { isActive: false },
    });
  });
} finally {
  await prisma.$disconnect();
}
