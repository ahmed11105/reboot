"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { getMeals, addMeal, removeMeal, addXpEvent } from "@/lib/store";
import { mealSuggestions, getSuggestedMeals } from "@/lib/data/meals";
import { Meal, MealType, MealSuggestion } from "@/types";
import { XP_VALUES } from "@/lib/engine/xp";
import { UtensilsCrossed, Plus, X, ChefHat, ShoppingBag, Clock } from "lucide-react";

const mealTypeLabels: Record<MealType, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snack",
};

const effortColors: Record<string, string> = {
  minimal: "bg-emerald-900/50 text-emerald-300",
  easy: "bg-blue-900/50 text-blue-300",
  medium: "bg-amber-900/50 text-amber-300",
};

export default function MealsPage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [filter, setFilter] = useState<string>("any");
  const [customMeal, setCustomMeal] = useState("");
  const [customType, setCustomType] = useState<MealType>("lunch");
  const [showCustom, setShowCustom] = useState(false);

  useEffect(() => {
    setMeals(getMeals());
  }, []);

  function handleLogSuggestion(suggestion: MealSuggestion) {
    const meal = addMeal(suggestion.type, suggestion.name);
    addXpEvent(`meal_${meal.id}`, XP_VALUES.meal_logged);
    setMeals(getMeals());
  }

  function handleLogCustom() {
    if (!customMeal.trim()) return;
    const meal = addMeal(customType, customMeal.trim());
    addXpEvent(`meal_${meal.id}`, XP_VALUES.meal_logged);
    setMeals(getMeals());
    setCustomMeal("");
    setShowCustom(false);
  }

  function handleRemove(id: string) {
    removeMeal(id);
    setMeals(getMeals());
  }

  const suggestions = getSuggestedMeals(filter);
  const mealTypes: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <UtensilsCrossed className="h-5 w-5 text-amber-400" />
          Meals
        </h1>
        <Badge variant="outline" className="font-mono">
          {meals.length} logged
        </Badge>
      </div>

      {/* Today's Meals */}
      {meals.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Today
          </p>
          {meals.map((meal) => (
            <Card key={meal.id} className="border-border/50">
              <CardContent className="flex items-center justify-between p-3">
                <div>
                  <p className="text-sm font-medium">{meal.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {mealTypeLabels[meal.meal_type]} · {new Date(meal.logged_at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => handleRemove(meal.id)}>
                  <X className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Quick Log Custom */}
      {showCustom ? (
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="flex gap-2">
              {mealTypes.map((t) => (
                <Button
                  key={t}
                  variant={customType === t ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCustomType(t)}
                  className="text-xs"
                >
                  {mealTypeLabels[t]}
                </Button>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="What did you eat?"
                value={customMeal}
                onChange={(e) => setCustomMeal(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogCustom()}
                className="flex-1"
              />
              <Button onClick={handleLogCustom} size="sm">
                Log
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Button
          variant="outline"
          className="w-full h-12 gap-2"
          onClick={() => setShowCustom(true)}
        >
          <Plus className="h-4 w-4" />
          Log a custom meal
        </Button>
      )}

      {/* Suggestions */}
      <div className="space-y-3">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Meal ideas — tap to log
        </p>

        <div className="flex gap-2 flex-wrap">
          <Button
            variant={filter === "any" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter("any")}
            className="text-xs"
          >
            All
          </Button>
          {mealTypes.map((t) => (
            <Button
              key={t}
              variant={filter === t ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(t)}
              className="text-xs"
            >
              {mealTypeLabels[t]}
            </Button>
          ))}
        </div>

        <div className="grid gap-2">
          {suggestions.map((s) => (
            <Card
              key={s.name}
              className="border-border/50 cursor-pointer hover:border-amber-500/30 transition-colors"
              onClick={() => handleLogSuggestion(s)}
            >
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.description}</p>
                  </div>
                  <Badge className={`text-[10px] ${effortColors[s.effort]}`}>
                    {s.effort}
                  </Badge>
                </div>
                <div className="flex gap-1 mt-2">
                  {s.tags.includes("takeaway") && (
                    <Badge variant="outline" className="text-[10px] gap-1">
                      <ShoppingBag className="h-3 w-3" />
                      Takeaway
                    </Badge>
                  )}
                  {s.tags.includes("quick") && (
                    <Badge variant="outline" className="text-[10px] gap-1">
                      <Clock className="h-3 w-3" />
                      Quick
                    </Badge>
                  )}
                  {s.tags.includes("protein") && (
                    <Badge variant="outline" className="text-[10px]">
                      Protein
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
