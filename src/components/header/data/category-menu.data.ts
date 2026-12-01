
export type CategoryIcon =
  | "smartphone"
  | "book-open"
  | "shirt"
  | "home";

export interface CategoryColumn {
  title: string;
  items: string[];
}

export interface StoreCategory {
  title: string;
  icon: CategoryIcon;
  href: string;
  columns: CategoryColumn[];
}

export const storeCategories: StoreCategory[] = [
  {
    title: "کالای دیجیتال",
    icon: "smartphone",
    href: "/products?category=electronics",
    columns: [
      {
        title: "موبایل",
        items: ["گوشی موبایل", "لوازم جانبی موبایل", "شارژر و کابل"],
      },
      {
        title: "لپ‌تاپ و کامپیوتر",
        items: ["لپ‌تاپ", "مانیتور", "لوازم جانبی کامپیوتر"],
      },
      {
        title: "صوتی و تصویری",
        items: ["هدفون و هندزفری", "اسپیکر", "لوازم جانبی"],
      },
    ],
  },
  {
    title: "کتاب و لوازم تحریر",
    icon: "book-open",
    href: "/products?category=books",
    columns: [
      {
        title: "کتاب",
        items: ["کتاب عمومی", "کتاب آموزشی", "کتاب کودک"],
      },
      {
        title: "لوازم تحریر",
        items: ["دفتر و کاغذ", "نوشت‌افزار", "ابزار طراحی"],
      },
    ],
  },
  {
    title: "مد و پوشاک",
    icon: "shirt",
    href: "/products?category=clothing",
    columns: [
      {
        title: "پوشاک",
        items: ["لباس مردانه", "لباس زنانه", "لباس کودک"],
      },
      {
        title: "اکسسوری",
        items: ["کیف و کوله", "ساعت", "عینک"],
      },
    ],
  },
  {
    title: "خانه و آشپزخانه",
    icon: "home",
    href: "/products",
    columns: [
      {
        title: "خانه",
        items: ["لوازم دکوراتیو", "نور و روشنایی", "لوازم نظافت"],
      },
      {
        title: "آشپزخانه",
        items: ["ظروف", "ابزار آشپزی", "لوازم برقی"],
      },
    ],
  },
];
