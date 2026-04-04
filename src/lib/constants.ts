export const PERMISSION_GROUPS = {
  Recipes: ["recipe:create", "recipe:publish"],
  Plans: ["plan:create", "plan:assign"],
  Approvals: ["swap:approve"],
  Customers: ["customer:view", "customer:manage"],
  Billing: ["billing:view"],
} as const;

export const STATUS_OPTIONS = {
  user: ["active", "blocked"] as const,
  recipe: ["draft", "published"] as const,
  subscription: ["active", "past_due", "canceled", "expired"] as const,
  planAssignment: ["active", "expired", "paused"] as const,
  swap: ["pending", "approved", "rejected"] as const,
  notification: ["queued", "sent", "failed"] as const,
  order: ["CREATED", "PENDING", "PAID", "FAILED", "CANCELED"] as const,
};

export const MEAL_SLOTS = ["breakfast", "lunch", "dinner", "snack"] as const;

export const GOAL_TYPES = [
  "weight_loss",
  "muscle_gain",
  "maintenance",
  "general",
  "fatloss",
  "recomposition",
] as const;

export const DIET_TYPES = [
  "vegetarian",
  "vegan",
  "keto",
  "balanced",
  "custom",
  "high_protein",
  "clean",
] as const;

export const COMMON_ALLERGENS = [
  "gluten",
  "dairy",
  "nuts",
  "soy",
  "eggs",
  "shellfish",
  "fish",
  "wheat",
] as const;

export const COUNTRY_CODES = [
  { code: "+91", label: "India (+91)" },
  { code: "+1", label: "US (+1)" },
  { code: "+44", label: "UK (+44)" },
  { code: "+61", label: "Australia (+61)" },
  { code: "+971", label: "UAE (+971)" },
  { code: "+65", label: "Singapore (+65)" },
] as const;

export const DAYS_OF_WEEK = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const DURATION_OPTIONS = ["7", "15", "30"] as const;
