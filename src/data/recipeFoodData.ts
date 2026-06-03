export type CookingUnit = 'gram' | 'kg' | 'ml' | 'liter' | 'cup' | 'tbsp' | 'tsp' | 'ounce' | 'pound' | 'piece';

export const cookingUnits: CookingUnit[] = ['gram', 'kg', 'ml', 'liter', 'cup', 'tbsp', 'tsp', 'ounce', 'pound', 'piece'];

export const cupProfiles = {
  generic: { label: 'Generic', unit: 'ml', value: 240, note: 'Generic cup conversion uses 1 cup = 240 ml.' },
  water: { label: 'Water / Milk', unit: 'ml', value: 240, note: '1 cup water or milk = 240 ml.' },
  flour: { label: 'Flour', unit: 'gram', value: 120, note: '1 cup flour is approximately 120 g.' },
  sugar: { label: 'Sugar', unit: 'gram', value: 200, note: '1 cup sugar is approximately 200 g.' },
  butter: { label: 'Butter', unit: 'gram', value: 227, note: '1 cup butter is approximately 227 g.' },
} as const;

export type CupProfile = keyof typeof cupProfiles;

export function convertCookingUnit(value: number, from: CookingUnit, to: CookingUnit, profile: CupProfile = 'generic') {
  if (!Number.isFinite(value) || value < 0) return null;
  if (from === to) return { value, note: 'Same unit selected.', formula: `${value} ${from} = ${value} ${to}` };

  const direct: Record<string, number> = {
    'gram:kg': 0.001,
    'kg:gram': 1000,
    'ml:liter': 0.001,
    'liter:ml': 1000,
    'tbsp:tsp': 3,
    'tsp:tbsp': 1 / 3,
    'tbsp:ml': 15,
    'tsp:ml': 5,
    'ounce:gram': 28.3495,
    'pound:gram': 453.592,
    'gram:ounce': 1 / 28.3495,
    'gram:pound': 1 / 453.592,
  };
  const key = `${from}:${to}`;
  if (direct[key]) {
    return { value: value * direct[key], note: 'Standard cooking conversion.', formula: `1 ${from} = ${direct[key]} ${to}` };
  }

  const cup = cupProfiles[profile];
  if (from === 'cup' && to === cup.unit) return { value: value * cup.value, note: cup.note, formula: `1 cup = ${cup.value} ${cup.unit}` };
  if (to === 'cup' && from === cup.unit) return { value: value / cup.value, note: cup.note, formula: `${cup.value} ${cup.unit} = 1 cup` };
  return null;
}

export const groceryKeywords: Record<string, string[]> = {
  Vegetables: ['onion', 'tomato', 'potato', 'carrot', 'capsicum', 'spinach', 'cabbage', 'garlic', 'ginger', 'peas', 'beans', 'cauliflower'],
  Fruits: ['apple', 'banana', 'mango', 'orange', 'grapes', 'papaya', 'melon', 'berries'],
  Dairy: ['milk', 'paneer', 'cheese', 'butter', 'curd', 'yogurt', 'cream', 'ghee'],
  Grains: ['rice', 'wheat', 'flour', 'oats', 'bread', 'pasta', 'poha', 'rava', 'suji'],
  Pulses: ['dal', 'lentil', 'chickpea', 'beans', 'rajma', 'chana', 'moong', 'toor'],
  Spices: ['salt', 'turmeric', 'chili', 'cumin', 'coriander', 'masala', 'pepper', 'cardamom', 'cinnamon', 'clove'],
  Oils: ['oil', 'olive oil', 'mustard oil', 'sunflower oil', 'ghee'],
  Sweeteners: ['sugar', 'jaggery', 'honey', 'dates', 'stevia'],
  Bakery: ['bread', 'bun', 'cake', 'yeast', 'baking powder', 'baking soda'],
  Frozen: ['frozen', 'ice cream', 'peas frozen'],
};

export function categorizeGroceryItem(item: string) {
  const lower = item.toLowerCase();
  for (const [category, keywords] of Object.entries(groceryKeywords)) {
    if (keywords.some(keyword => lower.includes(keyword))) return category;
  }
  return 'Others';
}

export const mealData = {
  vegetarian: {
    Indian: {
      breakfast: ['poha', 'upma', 'veg sandwich', 'oats with fruit', 'idli sambar'],
      lunch: ['dal rice', 'roti sabzi', 'paneer bhurji', 'veg khichdi', 'rajma chawal'],
      snack: ['fruit bowl', 'chana chaat', 'makhana', 'sprouts chaat', 'curd bowl'],
      dinner: ['veg pulao', 'roti paneer', 'dal khichdi', 'mixed veg curry', 'lemon rice'],
    },
    Gujarati: {
      breakfast: ['thepla with curd', 'dhokla', 'handvo', 'methi muthiya'],
      lunch: ['dal dhokli', 'rotli shaak', 'khichdi kadhi', 'sev tameta'],
      snack: ['khakhra', 'fafda salad', 'roasted chana', 'muthiya'],
      dinner: ['bajra rotla shaak', 'vegetable khichdi', 'kadhi rice', 'thepla wrap'],
    },
    Punjabi: {
      breakfast: ['aloo paratha', 'paneer sandwich', 'besan cheela', 'lassi oats'],
      lunch: ['chole rice', 'rajma chawal', 'paneer roti', 'dal makhani bowl'],
      snack: ['paneer tikka bites', 'fruit lassi', 'corn chaat', 'roasted makhana'],
      dinner: ['palak paneer', 'mixed dal roti', 'veg biryani', 'kadhi pakora rice'],
    },
    'South Indian': {
      breakfast: ['idli sambar', 'dosa chutney', 'uttapam', 'ragi porridge'],
      lunch: ['sambar rice', 'curd rice', 'lemon rice', 'veg thali'],
      snack: ['sundal', 'banana chips', 'filter coffee oats', 'paniyaram'],
      dinner: ['upma', 'rasam rice', 'appam stew', 'tomato rice'],
    },
    Mixed: {
      breakfast: ['idli', 'poha', 'thepla', 'oats', 'paratha'],
      lunch: ['dal rice', 'paneer wrap', 'khichdi', 'chole rice', 'veg pulao'],
      snack: ['fruit bowl', 'makhana', 'chana chaat', 'sundal'],
      dinner: ['roti sabzi', 'curd rice', 'dal khichdi', 'paneer curry'],
    },
  },
  'high protein': {
    Mixed: {
      breakfast: ['paneer bhurji toast', 'sprouts bowl', 'Greek yogurt oats', 'besan cheela'],
      lunch: ['chana salad bowl', 'tofu rice bowl', 'dal quinoa', 'paneer roti'],
      snack: ['roasted chana', 'peanut chaat', 'curd fruit bowl', 'protein lassi'],
      dinner: ['tofu stir fry', 'moong dal chilla', 'paneer tikka bowl', 'lentil soup'],
    },
  },
  budget: {
    Mixed: {
      breakfast: ['poha', 'upma', 'banana oats', 'thepla'],
      lunch: ['dal rice', 'khichdi', 'roti aloo sabzi', 'chana rice'],
      snack: ['roasted peanuts', 'banana', 'murmura chaat', 'chai toast'],
      dinner: ['vegetable pulao', 'dal roti', 'curd rice', 'eggless besan cheela'],
    },
  },
  'weight loss': {
    Mixed: {
      breakfast: ['oats porridge', 'sprouts bowl', 'idli sambar', 'fruit curd'],
      lunch: ['millet khichdi', 'dal salad', 'roti sabzi', 'vegetable soup bowl'],
      snack: ['makhana', 'cucumber chaat', 'fruit bowl', 'green tea chana'],
      dinner: ['clear soup', 'paneer salad', 'moong dal chilla', 'light khichdi'],
    },
  },
  'weight gain': {
    Mixed: {
      breakfast: ['peanut banana oats', 'paneer paratha', 'milk poha', 'dry fruit shake'],
      lunch: ['rajma rice', 'paneer pulao', 'dal roti ghee', 'chole paratha'],
      snack: ['banana shake', 'peanut chikki', 'cheese sandwich', 'dates milk'],
      dinner: ['veg biryani', 'paneer curry rice', 'khichdi with ghee', 'dal makhani roti'],
    },
  },
  normal: {
    Mixed: {
      breakfast: ['poha', 'upma', 'sandwich', 'idli', 'oats'],
      lunch: ['dal rice', 'roti sabzi', 'pulao', 'khichdi', 'paneer wrap'],
      snack: ['fruit', 'makhana', 'chaat', 'curd', 'nuts'],
      dinner: ['roti dal', 'veg pulao', 'curd rice', 'soup sandwich', 'dal khichdi'],
    },
  },
} as const;

export type DietPreference = keyof typeof mealData;
export type MealSlot = 'breakfast' | 'lunch' | 'snack' | 'dinner';

export const leftoverRecipes = [
  { keys: ['rice'], type: ['lunch', 'dinner', 'snack'], max: 20, name: 'Fried Rice', ingredients: ['leftover rice', 'mixed vegetables', 'soy sauce', 'spices'], steps: ['Saute vegetables.', 'Add rice and spices.', 'Toss on high heat for 2 minutes.'], difficulty: 'Easy' },
  { keys: ['rice'], type: ['lunch', 'dinner'], max: 10, name: 'Curd Rice', ingredients: ['leftover rice', 'curd', 'mustard seeds', 'curry leaves'], steps: ['Mix rice with curd.', 'Add tempering.', 'Serve chilled.'], difficulty: 'Easy' },
  { keys: ['roti'], type: ['breakfast', 'snack'], max: 20, name: 'Roti Pizza', ingredients: ['leftover roti', 'sauce', 'vegetables', 'cheese'], steps: ['Spread sauce on roti.', 'Add toppings.', 'Toast until crisp.'], difficulty: 'Easy' },
  { keys: ['roti'], type: ['snack', 'lunch'], max: 10, name: 'Roti Roll', ingredients: ['leftover roti', 'sabzi', 'curd dip'], steps: ['Warm roti.', 'Fill with sabzi.', 'Roll tightly.'], difficulty: 'Easy' },
  { keys: ['dal'], type: ['lunch', 'dinner'], max: 40, name: 'Dal Dhokli', ingredients: ['leftover dal', 'wheat dough', 'spices'], steps: ['Boil dal.', 'Add dough pieces.', 'Simmer until cooked.'], difficulty: 'Medium' },
  { keys: ['dal'], type: ['breakfast', 'lunch'], max: 20, name: 'Dal Paratha', ingredients: ['leftover dal', 'wheat flour', 'spices'], steps: ['Knead dal into flour.', 'Roll paratha.', 'Cook on tawa.'], difficulty: 'Medium' },
  { keys: ['sabzi', 'vegetable'], type: ['breakfast', 'snack', 'lunch'], max: 20, name: 'Sabzi Sandwich', ingredients: ['leftover sabzi', 'bread', 'chutney'], steps: ['Mash sabzi lightly.', 'Spread on bread.', 'Toast until golden.'], difficulty: 'Easy' },
  { keys: ['paneer'], type: ['lunch', 'dinner'], max: 20, name: 'Paneer Wrap', ingredients: ['paneer', 'roti', 'onion', 'chutney'], steps: ['Warm paneer filling.', 'Add to roti.', 'Roll and toast.'], difficulty: 'Easy' },
];

export const substituteData = {
  egg: [
    { ratio: '1 egg = 1/4 cup yogurt', note: 'Soft texture, works well in cakes.', bestFor: ['baking', 'dessert'] },
    { ratio: '1 egg = 1/2 mashed banana', note: 'Adds sweetness and banana flavor.', bestFor: ['baking', 'healthy'] },
    { ratio: '1 egg = 1 tbsp flax meal + 3 tbsp water', note: 'Vegan binder for muffins and cookies.', bestFor: ['vegan', 'baking'] },
  ],
  butter: [
    { ratio: '1 cup butter = 3/4 cup oil', note: 'Moister crumb, less buttery flavor.', bestFor: ['baking', 'cooking'] },
    { ratio: '1 cup butter = 1 cup ghee', note: 'Rich Indian cooking flavor.', bestFor: ['Indian food', 'cooking'] },
    { ratio: '1 cup butter = 1/2 cup applesauce', note: 'Low-fat baking option.', bestFor: ['healthy', 'baking'] },
  ],
  cream: [
    { ratio: '1 cup cream = 3/4 cup milk + 1/4 cup butter', note: 'Good for sauces.', bestFor: ['cooking'] },
    { ratio: '1 cup cream = 1 cup cashew paste', note: 'Rich Indian gravies.', bestFor: ['Indian food', 'vegan'] },
    { ratio: '1 cup cream = 1 cup hung curd', note: 'Tangy lighter option.', bestFor: ['healthy', 'cooking'] },
  ],
  sugar: [
    { ratio: '1 cup sugar = 1 cup jaggery powder', note: 'Earthy sweetness.', bestFor: ['Indian food', 'dessert'] },
    { ratio: '1 cup sugar = 3/4 cup honey', note: 'Reduce liquid slightly in baking.', bestFor: ['healthy', 'dessert'] },
    { ratio: '1 cup sugar = 1 cup dates paste', note: 'Natural sweetness with fiber.', bestFor: ['healthy'] },
  ],
  curd: [
    { ratio: '1 cup curd = 1 cup buttermilk', note: 'Thinner texture.', bestFor: ['cooking'] },
    { ratio: '1 cup curd = 1 cup vegan yogurt', note: 'Dairy-free alternative.', bestFor: ['vegan'] },
  ],
  yogurt: [
    { ratio: '1 cup yogurt = 1 cup curd', note: 'Closest everyday substitute.', bestFor: ['cooking', 'Indian food'] },
    { ratio: '1 cup yogurt = 1 cup sour cream', note: 'Richer and tangier.', bestFor: ['baking'] },
  ],
  paneer: [
    { ratio: '1 cup paneer = 1 cup tofu', note: 'Best vegan protein swap.', bestFor: ['vegan', 'high protein'] },
    { ratio: '1 cup paneer = 1 cup cottage cheese', note: 'Similar dairy profile.', bestFor: ['cooking'] },
    { ratio: '1 cup paneer = 1 cup mushrooms', note: 'Meaty texture for vegan curries.', bestFor: ['vegan', 'healthy'] },
  ],
};

export const tiffinIdeas = [
  { name: 'Veg Thepla Roll', age: ['kid', 'teen', 'adult'], pref: ['vegetarian', 'quick', 'budget'], time: 20, meal: ['school tiffin', 'office lunch', 'travel food'], ingredients: ['thepla', 'curd spread', 'carrot', 'capsicum'], steps: ['Spread curd dip.', 'Add vegetables.', 'Roll and pack.'], packing: 'Wrap in foil to keep it firm.' },
  { name: 'Paneer Sandwich', age: ['teen', 'adult'], pref: ['high protein', 'healthy'], time: 20, meal: ['school tiffin', 'office lunch'], ingredients: ['bread', 'paneer', 'chutney', 'onion'], steps: ['Mix paneer filling.', 'Toast sandwich.', 'Cool before packing.'], packing: 'Pack chutney separately to avoid sogginess.' },
  { name: 'Idli Bites', age: ['kid', 'teen', 'adult'], pref: ['healthy', 'quick'], time: 10, meal: ['school tiffin', 'travel food'], ingredients: ['idli', 'podI masala', 'ghee'], steps: ['Cut idli.', 'Toss with podi.', 'Pack with chutney powder.'], packing: 'Use dry chutney for travel.' },
  { name: 'Chana Chaat Box', age: ['teen', 'adult'], pref: ['high protein', 'budget', 'healthy'], time: 10, meal: ['office lunch', 'travel food'], ingredients: ['boiled chana', 'onion', 'tomato', 'lemon'], steps: ['Mix chana and vegetables.', 'Add lemon before eating.'], packing: 'Keep lemon dressing separate.' },
  { name: 'Veg Pulao Cup', age: ['kid', 'teen', 'adult'], pref: ['vegetarian', 'budget'], time: 30, meal: ['school tiffin', 'office lunch'], ingredients: ['rice', 'vegetables', 'spices'], steps: ['Cook pulao.', 'Cool slightly.', 'Pack with curd.'], packing: 'Pack curd in a leak-proof cup.' },
  { name: 'Makhana Snack Box', age: ['kid', 'teen', 'adult'], pref: ['quick', 'healthy'], time: 10, meal: ['school tiffin', 'travel food'], ingredients: ['makhana', 'ghee', 'salt', 'pepper'], steps: ['Roast makhana.', 'Season lightly.', 'Cool fully.'], packing: 'Cool before closing box to keep crisp.' },
];

export const bakingTable: Record<string, { cup: number; unit: 'gram' | 'ml' }> = {
  'all-purpose flour': { cup: 120, unit: 'gram' },
  sugar: { cup: 200, unit: 'gram' },
  'brown sugar': { cup: 220, unit: 'gram' },
  butter: { cup: 227, unit: 'gram' },
  'cocoa powder': { cup: 85, unit: 'gram' },
  milk: { cup: 240, unit: 'ml' },
};

export const spiceMixRatios: Record<string, Record<string, number>> = {
  'garam masala': { cumin: 20, coriander: 25, 'black pepper': 10, cardamom: 8, cinnamon: 8, cloves: 7, 'bay leaf': 5, nutmeg: 2, other: 15 },
  'chai masala': { ginger: 25, cardamom: 20, cinnamon: 15, 'black pepper': 15, cloves: 10, nutmeg: 5, fennel: 10 },
  'chaat masala': { amchur: 25, cumin: 20, 'black salt': 15, coriander: 12, pepper: 8, chili: 8, mint: 7, other: 5 },
  'pav bhaji masala': { coriander: 25, cumin: 15, chili: 15, fennel: 10, cinnamon: 8, cloves: 5, amchur: 7, turmeric: 5, other: 10 },
  'curry powder': { coriander: 30, turmeric: 20, cumin: 15, fenugreek: 8, chili: 8, ginger: 7, pepper: 5, other: 7 },
};

export const recipeNameTemplates = [
  'Spicy {ingredient} Masala',
  'Royal {ingredient} Delight',
  'Crispy {ingredient} Bites',
  'Healthy {ingredient} Bowl',
  'Creamy {ingredient} Curry',
  'Gujarati Style {ingredient} Special',
  '{style} {ingredient} Feast',
  '{taste} {ingredient} Tiffin Star',
  'Homestyle {ingredient} Magic',
  '{ingredient} Kitchen Classic',
  'Street Style {ingredient} Treat',
  'Festival {ingredient} Platter',
];

export function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : fallback;
  } catch {
    return fallback;
  }
}

export function safeWriteStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
