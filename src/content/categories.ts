import type { L, LList, Locale } from "@/i18n/config";

export type Gate = "A" | "B" | "C" | "D";
export type CategorySlug =
  | "vehicles-parts"
  | "industrial-equipment"
  | "construction-raw-materials"
  | "food-consumer-goods";
export type IconName = "car" | "gear" | "beam" | "leaf";

export interface HsRow {
  code: string;
  label: L;
}

export interface Category {
  slug: CategorySlug;
  gate: Gate;
  icon: IconName;
  media: string;
  name: L;
  short: L;
  lede: L;
  alt: L;
  scope: LList;
  inquiry: LList;
  hs: HsRow[];
}

export const categories: Category[] = [
  {
    slug: "vehicles-parts",
    gate: "A",
    icon: "car",
    media: "cat-vehicles",
    name: { en: "Vehicles & Parts", tr: "Araçlar ve Yedek Parçalar" },
    short: {
      en: "Passenger and commercial vehicles, and the parts that keep them running.",
      tr: "Binek ve ticari araçlar ile onları yolda tutan parçalar.",
    },
    lede: {
      en: "Gate A handles vehicles and parts: complete units, spare parts, tyres, batteries and lubricants, imported into Türkiye or exported from it.",
      tr: "A Kapısı araçları ve parçaları kapsar: komple araçlar, yedek parçalar, lastikler, aküler ve madeni yağlar; Türkiye'ye ithal ya da Türkiye'den ihraç.",
    },
    alt: {
      en: "Illustration: rows of cars and vans under a bright canopy hall.",
      tr: "Çizim: aydınlık bir salonda sıralanmış otomobiller ve panelvanlar.",
    },
    scope: {
      en: [
        "Passenger cars",
        "Light commercial vehicles and vans",
        "Trucks and buses",
        "Spare parts and components",
        "Tyres",
        "Batteries",
        "Lubricants and fluids",
      ],
      tr: [
        "Binek otomobiller",
        "Hafif ticari araçlar ve panelvanlar",
        "Kamyon ve otobüsler",
        "Yedek parça ve aksamlar",
        "Lastikler",
        "Aküler",
        "Madeni yağlar ve sıvılar",
      ],
    },
    inquiry: {
      en: [
        "Make, model and model year, or the part numbers",
        "Quantity",
        "New or used, and the specification: fuel, drive side, trim",
        "Destination country and port",
        "The Incoterms® rule you prefer",
      ],
      tr: [
        "Marka, model ve model yılı ya da parça numaraları",
        "Adet",
        "Sıfır veya ikinci el ve özellikler: yakıt, direksiyon yönü, donanım",
        "Varış ülkesi ve limanı",
        "Tercih ettiğiniz Incoterms® kuralı",
      ],
    },
    hs: [
      {
        code: "87",
        label: {
          en: "Vehicles other than railway or tramway rolling stock, and parts and accessories thereof",
          tr: "Demiryolu ve tramvay taşıtları dışındaki taşıtlar, bunların aksam, parça ve aksesuarları",
        },
      },
      {
        code: "87.03",
        label: {
          en: "Motor cars and other motor vehicles principally designed for the transport of persons",
          tr: "Esas itibarıyla insan taşımak için imal edilmiş otomobiller ve diğer motorlu taşıtlar",
        },
      },
      {
        code: "87.04",
        label: { en: "Motor vehicles for the transport of goods", tr: "Eşya taşımaya mahsus motorlu taşıtlar" },
      },
      {
        code: "87.08",
        label: {
          en: "Parts and accessories of the motor vehicles of headings 87.01 to 87.05",
          tr: "87.01–87.05 pozisyonlarındaki motorlu taşıtların aksam, parça ve aksesuarları",
        },
      },
      {
        code: "40.11",
        label: { en: "New pneumatic tyres, of rubber", tr: "Kauçuktan yeni dış lastikler" },
      },
      {
        code: "85.07",
        label: { en: "Electric accumulators (batteries)", tr: "Elektrik akümülatörleri (aküler)" },
      },
      {
        code: "27.10",
        label: {
          en: "Petroleum oils other than crude, including lubricating oils",
          tr: "Ham olanlar hariç petrol yağları, madeni yağlar dahil",
        },
      },
    ],
  },
  {
    slug: "industrial-equipment",
    gate: "B",
    icon: "gear",
    media: "cat-industrial",
    name: { en: "Industrial Equipment", tr: "Endüstriyel Ekipmanlar" },
    short: {
      en: "Machinery, power and handling equipment for plants and sites.",
      tr: "Tesisler ve şantiyeler için makine, enerji ve istif ekipmanı.",
    },
    lede: {
      en: "Gate B handles industrial equipment: machine tools, generators, earthmoving and material-handling machines, and the parts that support them.",
      tr: "B Kapısı endüstriyel ekipmanları kapsar: takım tezgâhları, jeneratörler, hafriyat ve istif makineleri ile bunları destekleyen parçalar.",
    },
    alt: {
      en: "Illustration: a CNC machine, generators, a compact excavator and crated equipment in a hall.",
      tr: "Çizim: bir salonda CNC tezgâhı, jeneratörler, mini ekskavatör ve sandıklı ekipman.",
    },
    scope: {
      en: [
        "Machine tools and CNC equipment",
        "Generators and power equipment",
        "Construction and earthmoving machinery",
        "Material-handling equipment",
        "Pumps, compressors and valves",
        "Electrical equipment and spare parts",
      ],
      tr: [
        "Takım tezgâhları ve CNC ekipmanları",
        "Jeneratörler ve enerji ekipmanları",
        "İnşaat ve hafriyat makineleri",
        "İstif ve taşıma ekipmanları",
        "Pompalar, kompresörler ve vanalar",
        "Elektrik ekipmanları ve yedek parçalar",
      ],
    },
    inquiry: {
      en: [
        "Machine type and the capacity you need",
        "Brand preference or a technical sheet",
        "Voltage and frequency at the destination",
        "Quantity",
        "Destination and the Incoterms® rule",
      ],
      tr: [
        "Makine tipi ve ihtiyaç duyduğunuz kapasite",
        "Marka tercihi veya teknik föy",
        "Varış yerindeki voltaj ve frekans",
        "Adet",
        "Varış yeri ve Incoterms® kuralı",
      ],
    },
    hs: [
      {
        code: "84",
        label: {
          en: "Nuclear reactors, boilers, machinery and mechanical appliances; parts thereof",
          tr: "Nükleer reaktörler, kazanlar, makineler ve mekanik cihazlar; bunların aksamı",
        },
      },
      {
        code: "84.29",
        label: {
          en: "Self-propelled bulldozers, graders, excavators and similar machines",
          tr: "Kendinden hareketli buldozerler, greyderler, ekskavatörler ve benzeri makineler",
        },
      },
      {
        code: "84.27",
        label: {
          en: "Fork-lift trucks and other works trucks fitted with lifting equipment",
          tr: "Forkliftler ve kaldırma tertibatlı diğer iş arabaları",
        },
      },
      {
        code: "84.57",
        label: { en: "Machining centres for working metal", tr: "Metal işlemeye mahsus işleme merkezleri" },
      },
      {
        code: "85",
        label: {
          en: "Electrical machinery and equipment and parts thereof",
          tr: "Elektrikli makine ve cihazlar ve bunların aksamı",
        },
      },
      {
        code: "85.02",
        label: { en: "Electric generating sets", tr: "Elektrik jeneratör grupları" },
      },
    ],
  },
  {
    slug: "construction-raw-materials",
    gate: "C",
    icon: "beam",
    media: "cat-construction",
    name: { en: "Construction & Raw Materials", tr: "İnşaat ve Ham Maddeler" },
    short: {
      en: "Steel, stone, cement and the other materials buildings are made of.",
      tr: "Çelik, taş, çimento ve binaları oluşturan diğer malzemeler.",
    },
    lede: {
      en: "Gate C covers construction and raw materials, from steel coil and rebar to marble, cement, tiles and insulation.",
      tr: "C Kapısı inşaat ve ham maddeleri kapsar: çelik rulo ve inşaat demirinden mermere, çimentoya, karoya ve yalıtıma.",
    },
    alt: {
      en: "Illustration: steel coils, rebar bundles, marble slabs and cement sacks on a waterfront yard.",
      tr: "Çizim: rıhtımda çelik rulolar, inşaat demiri demetleri, mermer plakalar ve çimento torbaları.",
    },
    scope: {
      en: [
        "Steel coil, sheet and rebar",
        "Structural profiles and pipes",
        "Marble and natural stone",
        "Cement and binders",
        "Ceramic tiles and sanitaryware",
        "Insulation and plastics",
      ],
      tr: [
        "Çelik rulo, sac ve inşaat demiri",
        "Yapısal profiller ve borular",
        "Mermer ve doğal taş",
        "Çimento ve bağlayıcılar",
        "Seramik karo ve vitrifiye",
        "Yalıtım malzemeleri ve plastikler",
      ],
    },
    inquiry: {
      en: [
        "Product and grade or standard, e.g. B500B rebar to EN or ASTM",
        "Dimensions and finish",
        "Tonnage or square metres",
        "Packing requirements",
        "Destination and the Incoterms® rule",
      ],
      tr: [
        "Ürün ve kalite ya da standart, ör. EN veya ASTM'ye göre B500B inşaat demiri",
        "Ölçüler ve yüzey",
        "Tonaj veya metrekare",
        "Ambalaj gereksinimleri",
        "Varış yeri ve Incoterms® kuralı",
      ],
    },
    hs: [
      { code: "72", label: { en: "Iron and steel", tr: "Demir ve çelik" } },
      {
        code: "72.08",
        label: {
          en: "Flat-rolled products of iron or non-alloy steel, hot-rolled",
          tr: "Demir veya alaşımsız çelikten sıcak haddelenmiş yassı mamuller",
        },
      },
      {
        code: "72.14",
        label: {
          en: "Bars and rods of iron or non-alloy steel, including rebar",
          tr: "Demir veya alaşımsız çelikten çubuklar, inşaat demiri dahil",
        },
      },
      {
        code: "68.02",
        label: {
          en: "Worked monumental or building stone, including marble",
          tr: "İşlenmiş anıt ve yapı taşları, mermer dahil",
        },
      },
      {
        code: "25.23",
        label: { en: "Portland cement and similar hydraulic cements", tr: "Portland çimentosu ve benzeri hidrolik çimentolar" },
      },
      {
        code: "69.07",
        label: { en: "Ceramic flags and paving, wall or floor tiles", tr: "Seramik döşeme ve kaplama karoları" },
      },
      { code: "39", label: { en: "Plastics and articles thereof", tr: "Plastikler ve mamulleri" } },
    ],
  },
  {
    slug: "food-consumer-goods",
    gate: "D",
    icon: "leaf",
    media: "cat-food",
    name: { en: "Food & Consumer Goods", tr: "Gıda ve Tüketim Ürünleri" },
    short: {
      en: "Food, textiles and everyday goods, packed for their market.",
      tr: "Gıda, tekstil ve gündelik ürünler, pazarına göre ambalajlı.",
    },
    lede: {
      en: "Gate D carries food and consumer goods: nuts and dried fruit, olive oil, packaged foods, textiles and household products.",
      tr: "D Kapısı gıda ve tüketim ürünlerini taşır: kuruyemiş ve kuru meyve, zeytinyağı, paketli gıdalar, tekstil ve ev ürünleri.",
    },
    alt: {
      en: "Illustration: crates of nuts and dried fruit, olive oil and folded textiles, ready for packing.",
      tr: "Çizim: kuruyemiş ve kuru meyve kasaları, zeytinyağı ve katlanmış tekstiller, ambalaja hazır.",
    },
    scope: {
      en: [
        "Nuts and dried fruit",
        "Olive oil and edible oils",
        "Packaged and processed foods",
        "Confectionery",
        "Textiles and home textiles",
        "Cosmetics and cleaning products",
      ],
      tr: [
        "Kuruyemiş ve kuru meyve",
        "Zeytinyağı ve yemeklik yağlar",
        "Paketli ve işlenmiş gıdalar",
        "Şekerleme",
        "Tekstil ve ev tekstili",
        "Kozmetik ve temizlik ürünleri",
      ],
    },
    inquiry: {
      en: [
        "Product, grade and crop year where it matters",
        "Packaging and the labelling language",
        "Quantity per shipment and how often",
        "Certificates required at the destination",
        "Destination and the Incoterms® rule",
      ],
      tr: [
        "Ürün, sınıf ve gerekiyorsa hasat yılı",
        "Ambalaj ve etiket dili",
        "Sevkiyat başına miktar ve sıklık",
        "Varış ülkesinde istenen sertifikalar",
        "Varış yeri ve Incoterms® kuralı",
      ],
    },
    hs: [
      { code: "08", label: { en: "Edible fruit and nuts", tr: "Yenilen meyveler ve sert kabuklu meyveler" } },
      {
        code: "08.02",
        label: { en: "Other nuts, including hazelnuts", tr: "Diğer sert kabuklu meyveler, fındık dahil" },
      },
      {
        code: "08.13",
        label: { en: "Dried fruit, such as apricots", tr: "Kurutulmuş meyveler, kayısı gibi" },
      },
      { code: "15.09", label: { en: "Olive oil and its fractions", tr: "Zeytinyağı ve fraksiyonları" } },
      {
        code: "17–21",
        label: {
          en: "Sugars, cocoa, cereal and other food preparations",
          tr: "Şekerler, kakao, hububat ve diğer gıda müstahzarları",
        },
      },
      {
        code: "33–34",
        label: {
          en: "Cosmetics, soaps and cleaning preparations",
          tr: "Kozmetik, sabun ve temizlik müstahzarları",
        },
      },
      {
        code: "61–63",
        label: { en: "Apparel and made-up textile articles", tr: "Giyim eşyası ve hazır tekstil eşyası" },
      },
    ],
  },
];

export const categorySlugs = categories.map((c) => c.slug);

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export function categoryHref(locale: Locale, slug: CategorySlug): string {
  return `/${locale}/categories/${slug}`;
}
