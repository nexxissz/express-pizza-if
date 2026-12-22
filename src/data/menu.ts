export type PizzaFilter = 'all' | 'creamy' | 'tomato' | 'meat' | 'meatless' | 'spicy';
export type DrinkFilter = 'all' | 'cola' | 'juice' | 'water' | 'tea';
export type PizzaSize = '30' | '40';

export interface MenuItem {
  id: string;
  name: string;
  subtitle: string;
  ingredients?: string[];
  description: string;
  categoryLabel: string;
  price30: number;
  price40?: number;
  weight30: string;
  weight40?: string;
  image: string;
  imageFilter?: string;
  imageCropPos?: string;
  imageCropSize?: string;
  imageDisplayScale?: number;
  featured?: boolean;
  spiceLevel?: 'Гостра' | 'Пікантна';
  tag?: string;
  pizzaTags?: Exclude<PizzaFilter, 'all'>[];
  drinkCategory?: Exclude<DrinkFilter, 'all'>;
  kind: 'pizza' | 'drink' | 'sauce';
}

export interface DeliveryDistrict {
  id: string;
  name: string;
  timeMinutes: number;
  distanceKm: string;
  note: string;
}

export const HERO_IMAGE = '/src/assets/images/hero_pizza_express_1797971024770.jpg';
export const OVEN_IMAGE = '/src/assets/images/bento_wood_oven_1797971026053.jpg';
export const INGREDIENTS_IMAGE = '/src/assets/images/bento_ingredients_1797971025704.jpg';

const IMG_MARGHERITA = '/src/assets/images/pizza_margherita_burrata_1797971027470.jpg';
const IMG_PEPPERONI = '/src/assets/images/pizza_diavola_truffle_1797971028466.jpg';
const IMG_TRUFFLE = '/src/assets/images/pizza_quattro_truffle_1797971028042.jpg';
const IMG_MEAT = '/src/assets/images/pizza_meat_deluxe_1797971881861.jpg';
const IMG_CREAMY_CHEESE = '/src/assets/images/pizza_creamy_cheese_1797971882074.jpg';
const IMG_CAESAR = '/src/assets/images/pizza_caesar_fresh_1797971882569.jpg';

const IMG_COLA_125 = '/src/assets/images/coca_cola_125_pet_1797972631094.jpg';
const IMG_COLA_05 = '/src/assets/images/coca_cola_05_pet_1797972631929.jpg';
const IMG_COLA_CAN = '/src/assets/images/label_cola_can_1797972336058.jpg';
const IMG_TEA_LIME = '/src/assets/images/fuzetea_lime_pet_1797972628248.jpg';
const IMG_TEA_PEACH = '/src/assets/images/fuzetea_peach_pet_1797972628790.jpg';
const IMG_TEA_BERRY = '/src/assets/images/fuzetea_berry_pet_1797972630864.jpg';
const IMG_RICH_TOMATO = '/src/assets/images/label_rich_tomato_1797972338071.jpg';
const IMG_CAPPY_MULTI = '/src/assets/images/label_cappy_mini_1797972336452.jpg';
const IMG_CAPPY_APPLE_GRAPE = '/src/assets/images/cappy_grape_apple_1797972631917.jpg';
const IMG_WATER_BOTTLE = '/src/assets/images/label_bonaqua_water_1797972337531.jpg';

const IMG_SAUCE_GARLIC = '/src/assets/images/prod_sauce_garlic_bowl_1797972156718.jpg';
const IMG_SAUCE_BBQ = '/src/assets/images/sauce_bbq_glass_bowl_1797972760364.jpg';
const IMG_SAUCE_CHEESE = '/src/assets/images/prod_sauce_cheese_bowl_1797972158061.jpg';
const IMG_SAUCE_TARTAR = '/src/assets/images/sauce_tartar_glass_bowl_1797972761952.jpg';
const IMG_SAUCE_CHILI = '/src/assets/images/sauce_chili_glass_bowl_1797972759689.jpg';
const IMG_SAUCE_HONEY = '/src/assets/images/sauce_honey_glass_bowl_1797972761158.jpg';

export const BUSINESS_INFO = {
  brand: 'Express Pizza',
  address: 'вул. Галицька, 98',
  district: 'р-н Пасічна',
  city: 'Івано-Франківськ',
  hours: 'Щодня, 11:00 – 21:30',
  hoursShort: '11:00–21:30',
  phonePrimary: '(096) 81-09-555',
  phonePrimaryHref: 'tel:+380968109555',
  phoneSecondary: '(095) 81-09-555',
  phoneSecondaryHref: 'tel:+380958109555',
  pickupDiscount: '-20%',
  promo: '1+1=3',
  freeSauceNote: 'До кожної піци часниковий або медовий соус у подарунок',
};

export const SOCIAL_LINKS = [
  {
    id: 'instagram',
    label: 'Instagram',
    href: 'https://www.instagram.com/express_pizza.if/',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    href: 'https://www.tiktok.com/@express_pizza',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    href: 'https://www.facebook.com/exp.if/',
  },
] as const;

export const FREE_DELIVERY_THRESHOLD = 0;
export const BASE_DELIVERY_FEE = 0;

export const PIZZA_CATEGORIES: { id: PizzaFilter; label: string }[] = [
  { id: 'all', label: 'Усі' },
  { id: 'creamy', label: 'Вершкова' },
  { id: 'tomato', label: 'Томатна' },
  { id: 'meat', label: 'М’ясна' },
  { id: 'meatless', label: 'Без м’яса' },
  { id: 'spicy', label: 'Гостра' },
];

export const DRINK_CATEGORIES: { id: DrinkFilter; label: string }[] = [
  { id: 'all', label: 'Усі' },
  { id: 'cola', label: 'Кола' },
  { id: 'juice', label: 'Соки' },
  { id: 'water', label: 'Вода' },
  { id: 'tea', label: 'Чай' },
];

export const PIZZA_ITEMS: MenuItem[] = [
  {
    id: 'margherita',
    name: 'Маргарита',
    subtitle: 'Помідори, соус томати пелаті, базилік, сир моцарела',
    ingredients: ['Соус томати пелаті', 'Сир моцарела', 'Свіжі помідори', 'Базилік'],
    description:
      'Класична піца з соусом із томатів пелаті, сиром моцарела, свіжими помідорами та ароматним базиліком. До піци у подарунок — часниковий або медовий соус на вибір.',
    kind: 'pizza',
    pizzaTags: ['tomato', 'meatless'],
    categoryLabel: 'Томатна · Без м’яса',
    price30: 210,
    weight30: '30 см',
    image: IMG_MARGHERITA,
    featured: true,
    tag: 'Класика',
  },
  {
    id: 'pepperoni',
    name: 'Пепероні',
    subtitle: 'Соус томати пелаті, сир моцарела, пепероні, орегано',
    ingredients: ['Соус томати пелаті', 'Сир моцарела', 'Ковбаса пепероні', 'Орегано'],
    description:
      'Насичена піца на томатному соусі пелаті з тягучою моцарелою, пікантною ковбасою пепероні та духмяним орегано. До піци у подарунок — часниковий або медовий соус на вибір.',
    kind: 'pizza',
    pizzaTags: ['tomato', 'meat'],
    categoryLabel: 'Томатна · М’ясна',
    price30: 285,
    weight30: '30 см',
    image: IMG_PEPPERONI,
    featured: true,
    spiceLevel: 'Пікантна',
    tag: 'Хіт замовлень',
  },
  {
    id: 'with-truffle',
    name: 'З трюфелем',
    subtitle: 'Сир моцарела, соус Бешамель, бекон, пармезан, печериці, трюфельна паста',
    ingredients: [
      'Соус Бешамель',
      'Сир моцарела',
      'Сир пармезан',
      'Бекон',
      'Печериці',
      'Трюфельна паста',
    ],
    description:
      'Авторська піца на ніжному соусі Бешамель із моцарелою, пармезаном, хрустким беконом, печерицями та ароматною трюфельною пастою.',
    kind: 'pizza',
    pizzaTags: ['creamy', 'meat'],
    categoryLabel: 'Вершкова · М’ясна',
    price30: 380,
    weight30: '30 см',
    image: IMG_TRUFFLE,
    featured: true,
    tag: 'Авторська',
  },
  {
    id: 'salami',
    name: 'Салямі',
    subtitle: 'Соус томати пелаті, сир моцарела, салямі, орегано',
    ingredients: ['Соус томати пелаті', 'Сир моцарела', 'Салямі', 'Орегано'],
    description:
      'Популярна класична піца з соусом томати пелаті, моцарелою, скибочками салямі та орегано.',
    kind: 'pizza',
    pizzaTags: ['tomato', 'meat'],
    categoryLabel: 'Томатна · М’ясна',
    price30: 240,
    weight30: '30 см',
    image: IMG_MEAT,
  },
  {
    id: 'hawaiian',
    name: 'Гавайська',
    subtitle: 'Сир моцарела, соус Бешамель, ананас, курка',
    ingredients: ['Соус Бешамель', 'Сир моцарела', 'Куряче філе', 'Ананас'],
    description:
      'Ніжне поєднання курячого філе та соковитого ананасу на вершковому соусі Бешамель із сиром моцарела.',
    kind: 'pizza',
    pizzaTags: ['creamy', 'meat'],
    categoryLabel: 'Вершкова · М’ясна',
    price30: 280,
    weight30: '30 см',
    image: IMG_CREAMY_CHEESE,
  },
  {
    id: 'pancetta',
    name: 'Панчета',
    subtitle: 'Сир моцарела, шинка, соус томати пелаті, базилік, печериці',
    ingredients: ['Соус томати пелаті', 'Сир моцарела', 'Шинка', 'Печериці', 'Базилік'],
    description:
      'Ситна піца на соусі томати пелаті з шинкою, печерицями, сиром моцарела та базиліком.',
    kind: 'pizza',
    pizzaTags: ['tomato', 'meat'],
    categoryLabel: 'Томатна · М’ясна',
    price30: 285,
    weight30: '30 см',
    image: HERO_IMAGE,
  },
  {
    id: 'toscana',
    name: 'Тоскана',
    subtitle: 'Кукурудза, соус Бешамель, сир моцарела, печериці, курка',
    ingredients: ['Соус Бешамель', 'Сир моцарела', 'Курка', 'Печериці', 'Кукурудза'],
    description:
      'Легка вершкова піца з куркою, печерицями, солодкою кукурудзою та сиром моцарела.',
    kind: 'pizza',
    pizzaTags: ['creamy', 'meat'],
    categoryLabel: 'Вершкова · М’ясна',
    price30: 305,
    weight30: '30 см',
    image: IMG_TRUFFLE,
  },
  {
    id: 'quattro-formaggi',
    name: 'Кватро Формаджі',
    subtitle: 'Моцарела, пармезан, королівський, дор блю, груша, соус Бешамель, медовий соус',
    ingredients: [
      'Соус Бешамель',
      'Сир моцарела',
      'Сир пармезан',
      'Сир королівський',
      'Сир дор блю',
      'Груша',
      'Медовий соус',
    ],
    description:
      'Чотири сири в поєднанні зі стиглою грушею, соусом Бешамель та ароматним медовим соусом.',
    kind: 'pizza',
    pizzaTags: ['creamy', 'meatless'],
    categoryLabel: 'Вершкова · Без м’яса',
    price30: 315,
    weight30: '30 см',
    image: IMG_CREAMY_CHEESE,
  },
  {
    id: 'spicy-deluxe',
    name: 'Гостра Делюкс',
    subtitle: 'Сир моцарела, соус томати пелаті, халапеньйо, салямі, орегано, курка',
    ingredients: [
      'Соус томати пелаті',
      'Сир моцарела',
      'Перець халапеньйо',
      'Салямі',
      'Курка',
      'Орегано',
    ],
    description:
      'Для поціновувачів яскравої гостроти: перчик халапеньйо, салямі, курка та орегано на соусі томати пелаті.',
    kind: 'pizza',
    pizzaTags: ['tomato', 'meat', 'spicy'],
    categoryLabel: 'Томатна · Гостра',
    price30: 315,
    weight30: '30 см',
    spiceLevel: 'Гостра',
    image: IMG_PEPPERONI,
  },
  {
    id: 'spicy-classic',
    name: 'Гостра',
    subtitle: 'Сир моцарела, мисливські ковбаски, помідори, соус томати пелаті',
    ingredients: ['Соус томати пелаті', 'Сир моцарела', 'Мисливські ковбаски', 'Помідори'],
    description:
      'Пікантна томатна піца з мисливськими ковбасками, стиглими помідорами та тягучою моцарелою.',
    kind: 'pizza',
    pizzaTags: ['tomato', 'meat', 'spicy'],
    categoryLabel: 'Томатна · Гостра',
    price30: 310,
    weight30: '30 см',
    spiceLevel: 'Гостра',
    image: IMG_MEAT,
  },
  {
    id: 'bavovna',
    name: 'Бавовна',
    subtitle: 'Соус томати пелаті, сир моцарела, кримська цибуля, огірок',
    ingredients: ['Соус томати пелаті', 'Сир моцарела', 'Кримська цибуля', 'Маринований огірок'],
    description:
      'Яскрава томатна піца з гострим характером, кримською цибулею, хрустким огірком та сиром моцарела.',
    kind: 'pizza',
    pizzaTags: ['tomato', 'spicy'],
    categoryLabel: 'Томатна · Гостра',
    price30: 290,
    weight30: '30 см',
    spiceLevel: 'Гостра',
    image: IMG_MARGHERITA,
  },
  {
    id: 'meat-pizza',
    name: 'М’ясна піца',
    subtitle: 'Соус томати пелаті, моцарела, салямі, шинка, бекон, мисливські ковбаски, базилік',
    ingredients: [
      'Соус томати пелаті',
      'Сир моцарела',
      'Салямі',
      'Шинка',
      'Бекон',
      'Мисливські ковбаски',
      'Базилік',
    ],
    description:
      'Щедра м’ясна начинка із салямі, шинки, бекону та мисливських ковбасок на томатному соусі пелаті.',
    kind: 'pizza',
    pizzaTags: ['tomato', 'meat'],
    categoryLabel: 'Томатна · М’ясна',
    price30: 335,
    weight30: '30 см',
    image: IMG_MEAT,
  },
  {
    id: 'four-meats-deluxe',
    name: '4 м’яса Делюкс',
    subtitle: 'Соус Бешамель, моцарела, базилік, шинка, бекон, курка, салямі',
    ingredients: ['Соус Бешамель', 'Сир моцарела', 'Шинка', 'Бекон', 'Курка', 'Салямі', 'Базилік'],
    description:
      'Чотири види м’яса — шинка, бекон, курка та салямі — під тягучою моцарелою на соусі Бешамель.',
    kind: 'pizza',
    pizzaTags: ['creamy', 'meat'],
    categoryLabel: 'Вершкова · М’ясна',
    price30: 355,
    weight30: '30 см',
    image: IMG_MEAT,
  },
  {
    id: 'caesar',
    name: 'Цезар',
    subtitle: 'Пармезан, салат айсберг, перепелине яйце, соус Бешамель, моцарела, чері, курка',
    ingredients: [
      'Соус Бешамель',
      'Сир моцарела',
      'Сир пармезан',
      'Куряче філе',
      'Салат айсберг',
      'Томати чері',
      'Перепелине яйце',
    ],
    description:
      'Популярний смак салату Цезар на тонкому коржі з курячим філе, помідорами чері, пармезаном і хрустким айсбергом.',
    kind: 'pizza',
    pizzaTags: ['creamy', 'meat'],
    categoryLabel: 'Вершкова · М’ясна',
    price30: 390,
    weight30: '30 см',
    image: IMG_CAESAR,
  },
];

export const DRINK_ITEMS: MenuItem[] = [
  {
    id: 'coca-cola-125',
    name: 'Кока-кола 1.25 л',
    subtitle: 'Газований освіжаючий напій',
    description: 'Велика пляшка для компанії до акції 1+1=3.',
    kind: 'drink',
    drinkCategory: 'cola',
    categoryLabel: 'Кола',
    price30: 110,
    weight30: '1.25 л',
    image: IMG_COLA_125,
  },
  {
    id: 'coca-cola-05',
    name: 'Кока-кола 0.5 л',
    subtitle: 'Газований освіжаючий напій',
    description: 'Пляшка 0.5 л, подається охолодженою до замовлення.',
    kind: 'drink',
    drinkCategory: 'cola',
    categoryLabel: 'Кола',
    price30: 60,
    weight30: '0.5 л',
    image: IMG_COLA_05,
  },
  {
    id: 'coca-cola-033',
    name: 'Кока-кола 0.33 л з/б',
    subtitle: 'Газований напій у бляшанці',
    description: 'Охолоджена бляшанка 0.33 л.',
    kind: 'drink',
    drinkCategory: 'cola',
    categoryLabel: 'Кола',
    price30: 40,
    weight30: '0.33 л',
    image: IMG_COLA_CAN,
  },
  {
    id: 'tea-lime',
    name: 'Чай Лайм',
    subtitle: 'Освіжаючий холодний чай FuzeTea',
    description: 'Охолоджений зелений чай FuzeTea зі смаком лайма.',
    kind: 'drink',
    drinkCategory: 'tea',
    categoryLabel: 'Чай',
    price30: 50,
    weight30: '0.5 л',
    image: IMG_TEA_LIME,
  },
  {
    id: 'tea-peach',
    name: 'Чай Персик',
    subtitle: 'Фруктовий холодний чай FuzeTea',
    description: 'Охолоджений чорний чай FuzeTea зі смаком стиглого персика.',
    kind: 'drink',
    drinkCategory: 'tea',
    categoryLabel: 'Чай',
    price30: 50,
    weight30: '0.5 л',
    image: IMG_TEA_PEACH,
  },
  {
    id: 'tea-berry',
    name: 'Чай Лісова ягода',
    subtitle: 'Ягідний холодний чай FuzeTea',
    description: 'Охолоджений чай FuzeTea зі смаком лісових ягід.',
    kind: 'drink',
    drinkCategory: 'tea',
    categoryLabel: 'Чай',
    price30: 50,
    weight30: '0.5 л',
    image: IMG_TEA_BERRY,
  },
  {
    id: 'rich-tomato-1l',
    name: 'Сік томатний Rich',
    subtitle: 'Натуральний томатний сік',
    description: 'Пакет 1 л, чудово поєднується з гострою та м’ясною піцою.',
    kind: 'drink',
    drinkCategory: 'juice',
    categoryLabel: 'Соки',
    price30: 140,
    weight30: '1 л',
    image: IMG_RICH_TOMATO,
    imageDisplayScale: 1.06,
  },
  {
    id: 'rich-multi-02',
    name: 'Сік мультивітамін Rich',
    subtitle: 'Фруктовий мікс Cappy Mini',
    description: 'Зручний формат 0.2 л.',
    kind: 'drink',
    drinkCategory: 'juice',
    categoryLabel: 'Соки',
    price30: 40,
    weight30: '0.2 л',
    image: IMG_CAPPY_MULTI,
  },
  {
    id: 'rich-apple-grape-02',
    name: 'Сік яблучно-виноградний Rich',
    subtitle: 'Освітлений сік Cappy Mini',
    description: 'Зручний формат 0.2 л.',
    kind: 'drink',
    drinkCategory: 'juice',
    categoryLabel: 'Соки',
    price30: 40,
    weight30: '0.2 л',
    image: IMG_CAPPY_APPLE_GRAPE,
  },
  {
    id: 'bonaqua-1l-sparkling',
    name: 'Вода Bonaqua (сильногазована)',
    subtitle: 'Мінеральна питна вода',
    description: 'Освіжаюча сильногазована вода об’ємом 1 л.',
    kind: 'drink',
    drinkCategory: 'water',
    categoryLabel: 'Вода',
    price30: 40,
    weight30: '1 л',
    image: IMG_WATER_BOTTLE,
    imageDisplayScale: 1.06,
  },
  {
    id: 'bonaqua-05-sparkling',
    name: 'Вода Bonaqua (сильногазована)',
    subtitle: 'Мінеральна питна вода',
    description: 'Охолоджена сильногазована вода об’ємом 0.5 л.',
    kind: 'drink',
    drinkCategory: 'water',
    categoryLabel: 'Вода',
    price30: 30,
    weight30: '0.5 л',
    image: IMG_WATER_BOTTLE,
  },
  {
    id: 'bonaqua-05-still',
    name: 'Вода Bonaqua (негазована)',
    subtitle: 'Чиста негазована вода',
    description: 'Класична негазована вода об’ємом 0.5 л.',
    kind: 'drink',
    drinkCategory: 'water',
    categoryLabel: 'Вода',
    price30: 30,
    weight30: '0.5 л',
    image: IMG_WATER_BOTTLE,
    imageFilter: 'brightness(1.02) saturate(0.85)',
  },
];

export const SAUCE_ITEMS: MenuItem[] = [
  {
    id: 'garlic-sauce',
    name: 'Соус часниковий',
    subtitle: 'Ніжний вершково-часниковий соус до бортиків',
    description: 'До кожної піци один часниковий або медовий соус вже йде у подарунок.',
    kind: 'sauce',
    categoryLabel: 'Соус',
    price30: 25,
    weight30: 'порція',
    image: IMG_SAUCE_GARLIC,
  },
  {
    id: 'bbq-sauce',
    name: 'Соус барбекю',
    subtitle: 'Пряний соус із димними нотками',
    description: 'Ідеально доповнює М’ясну, Пепероні та 4 м’яса Делюкс.',
    kind: 'sauce',
    categoryLabel: 'Соус',
    price30: 25,
    weight30: 'порція',
    image: IMG_SAUCE_BBQ,
  },
  {
    id: 'cheese-sauce',
    name: 'Соус сирний',
    subtitle: 'Насичений сирний соус до піци',
    description: 'Чудово поєднується з м’ясними та класичними піцами.',
    kind: 'sauce',
    categoryLabel: 'Соус',
    price30: 25,
    weight30: 'порція',
    image: IMG_SAUCE_CHEESE,
  },
  {
    id: 'tartar-sauce',
    name: 'Соус тартар',
    subtitle: 'Класичний соус із нотками трав та огірка',
    description: 'Фірмовий додаток до бортиків піци.',
    kind: 'sauce',
    categoryLabel: 'Соус',
    price30: 25,
    weight30: 'порція',
    image: IMG_SAUCE_TARTAR,
  },
  {
    id: 'sweet-chili-sauce',
    name: 'Соус солодкий чилі',
    subtitle: 'Баланс солодкості та легкої гостроти',
    description: 'Чудовий вибір до піци з куркою або гострих позицій.',
    kind: 'sauce',
    categoryLabel: 'Соус',
    price30: 25,
    weight30: 'порція',
    image: IMG_SAUCE_CHILI,
  },
  {
    id: 'honey-sauce',
    name: 'Соус медовий',
    subtitle: 'Ароматний солодкий акцент до сирних піц',
    description: 'До кожної піци один часниковий або медовий соус вже йде у подарунок.',
    kind: 'sauce',
    categoryLabel: 'Соус',
    price30: 25,
    weight30: 'порція',
    image: IMG_SAUCE_HONEY,
  },
];

export const DELIVERY_DISTRICTS: DeliveryDistrict[] = [
  {
    id: 'pasichna',
    name: 'Пасічна',
    timeMinutes: 29,
    distanceKm: 'поруч із закладом',
    note: 'Пришвидшена безкоштовна доставка (29–39 хв) із вул. Галицької, 98',
  },
  {
    id: 'center',
    name: 'Центр / Ратуша',
    timeMinutes: 39,
    distanceKm: 'безкоштовно',
    note: 'Безкоштовна доставка по місту Івано-Франківськ (до 59 хв)',
  },
  {
    id: 'kaskad',
    name: 'Каскад',
    timeMinutes: 49,
    distanceKm: 'безкоштовно',
    note: 'Доставляємо безкоштовно навіть при замовленні однієї піци',
  },
  {
    id: 'bam',
    name: 'БАМ',
    timeMinutes: 49,
    distanceKm: 'безкоштовно',
    note: 'Безкоштовна доставка в межах міста Івано-Франківськ (до 59 хв)',
  },
  {
    id: 'vovchynets',
    name: 'Вовчинець',
    timeMinutes: 55,
    distanceKm: 'безкоштовно',
    note: 'Можливе замовлення на конкретний час або на наступний день',
  },
  {
    id: 'opryshivtsi',
    name: 'Опришівці',
    timeMinutes: 59,
    distanceKm: 'безкоштовно',
    note: 'Безкоштовна доставка по місту Івано-Франківськ (до 59 хв)',
  },
];

export const CRAFT_SPECS = [
  {
    id: 'dough',
    label: 'Корж',
    title: 'Тонкий або пухкий корж на вибір',
    metric: '30 / 40',
    metricLabel: 'см діаметр піци',
    detail:
      'Обирайте улюблений розмір і тип коржа під кожну піцу — від класичної Маргарити до ситної 4 м’яса Делюкс. Точну ціну для 40 см можна уточнити за телефоном замовлення.',
  },
  {
    id: 'sauce',
    label: 'Соуси',
    title: 'Томати пелаті або Бешамель',
    metric: '0 ₴',
    metricLabel: 'соус до кожної піци',
    detail:
      'Готуємо на томатній основі пелаті або вершковому соусі Бешамель. До кожної піци у подарунок додаємо часниковий або медовий соус на ваш вибір.',
  },
  {
    id: 'promo',
    label: 'Акції',
    title: '1+1=3 та знижка -20% на самовиніс',
    metric: '-20%',
    metricLabel: 'при самовивозі',
    detail:
      'Замовляйте дві піци та отримуйте третю у подарунок за акцією 1+1=3. Забирайте замовлення самостійно з вул. Галицької, 98 зі знижкою 20%.',
  },
];
