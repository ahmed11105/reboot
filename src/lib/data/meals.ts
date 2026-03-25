import { MealSuggestion } from "@/types";

export const mealSuggestions: MealSuggestion[] = [
  // Breakfast / First meal
  {
    name: "Eggs on toast",
    description: "2 scrambled or fried eggs on buttered toast",
    type: "breakfast",
    effort: "easy",
    tags: ["protein", "quick", "home"],
  },
  {
    name: "Porridge with banana",
    description: "Oats with milk, sliced banana, drizzle of honey",
    type: "breakfast",
    effort: "easy",
    tags: ["carbs", "quick", "home"],
  },
  {
    name: "Yoghurt + granola",
    description: "Greek yoghurt with granola and berries",
    type: "breakfast",
    effort: "minimal",
    tags: ["protein", "quick", "home"],
  },
  {
    name: "Toast with peanut butter",
    description: "2 slices of toast with peanut butter and banana",
    type: "breakfast",
    effort: "minimal",
    tags: ["protein", "quick", "home"],
  },
  {
    name: "Cereal",
    description: "Bowl of cereal with milk — zero effort, still counts",
    type: "breakfast",
    effort: "minimal",
    tags: ["carbs", "quick", "home"],
  },

  // Lunch
  {
    name: "Chicken wrap",
    description: "Tortilla with chicken, lettuce, mayo, whatever you have",
    type: "lunch",
    effort: "easy",
    tags: ["protein", "home"],
  },
  {
    name: "Noodles + eggs",
    description: "Instant noodles with a fried egg on top — quick protein boost",
    type: "lunch",
    effort: "easy",
    tags: ["protein", "carbs", "quick", "home"],
  },
  {
    name: "Beans on toast",
    description: "Baked beans on toast. Classic, cheap, filling",
    type: "lunch",
    effort: "minimal",
    tags: ["protein", "carbs", "quick", "home"],
  },
  {
    name: "Sandwich",
    description: "Ham/cheese/tuna sandwich with crisps",
    type: "lunch",
    effort: "easy",
    tags: ["protein", "carbs", "home"],
  },
  {
    name: "Soup + bread",
    description: "Tin of soup with bread. Warm, easy, filling",
    type: "lunch",
    effort: "minimal",
    tags: ["carbs", "quick", "home"],
  },

  // Dinner
  {
    name: "Grilled chicken + rice",
    description: "Chicken breast or thighs with rice and veg",
    type: "dinner",
    effort: "medium",
    tags: ["protein", "carbs", "home"],
  },
  {
    name: "Salmon bowl",
    description: "Salmon fillet with rice, avocado, soy sauce",
    type: "dinner",
    effort: "medium",
    tags: ["protein", "omega3", "home"],
  },
  {
    name: "Pasta + sauce",
    description: "Pasta with jar sauce, add some cheese on top",
    type: "dinner",
    effort: "easy",
    tags: ["carbs", "quick", "home"],
  },
  {
    name: "Stir fry",
    description: "Whatever veg + protein in a pan with soy sauce and noodles",
    type: "dinner",
    effort: "medium",
    tags: ["protein", "carbs", "home"],
  },
  {
    name: "Fish fingers + chips",
    description: "Oven fish fingers with oven chips and beans",
    type: "dinner",
    effort: "easy",
    tags: ["protein", "carbs", "home"],
  },

  // Takeaway / Eating out
  {
    name: "Meal deal",
    description: "Tesco/Sainsbury's meal deal — sandwich + drink + snack",
    type: "lunch",
    effort: "minimal",
    tags: ["takeaway", "quick"],
  },
  {
    name: "Nando's",
    description: "Quarter chicken, rice, corn — solid protein meal",
    type: "dinner",
    effort: "minimal",
    tags: ["protein", "takeaway"],
  },
  {
    name: "Subway",
    description: "Footlong sub — chicken tikka or meatball marinara",
    type: "lunch",
    effort: "minimal",
    tags: ["protein", "takeaway"],
  },
  {
    name: "Kebab wrap",
    description: "Chicken kebab wrap with salad",
    type: "dinner",
    effort: "minimal",
    tags: ["protein", "takeaway"],
  },
  {
    name: "Chinese takeaway",
    description: "Sweet & sour chicken with egg fried rice",
    type: "dinner",
    effort: "minimal",
    tags: ["takeaway"],
  },

  // Snacks
  {
    name: "Banana + peanut butter",
    description: "Quick protein + carbs combo",
    type: "snack",
    effort: "minimal",
    tags: ["protein", "quick", "home"],
  },
  {
    name: "Protein bar",
    description: "Grab-and-go protein",
    type: "snack",
    effort: "minimal",
    tags: ["protein", "quick"],
  },
  {
    name: "Cheese + crackers",
    description: "Simple, filling, satisfying",
    type: "snack",
    effort: "minimal",
    tags: ["protein", "quick", "home"],
  },
];

export function getSuggestedMeals(mealType: string, effort?: string): MealSuggestion[] {
  return mealSuggestions.filter((m) => {
    if (mealType !== "any" && m.type !== mealType) return false;
    if (effort && m.effort !== effort) return false;
    return true;
  });
}

export function getRandomMealSuggestion(mealType: string): MealSuggestion {
  const options = getSuggestedMeals(mealType);
  return options[Math.floor(Math.random() * options.length)];
}
