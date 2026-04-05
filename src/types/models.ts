// ── Tenant ──────────────────────────────────────────────────────
export interface Tenant {
  _id: string;
  name: string;
  brand?: string;
  /** ISO 4217 alphabetic code (e.g. USD, INR) */
  currency?: string;
  app?: string;
  appPackageName?: string;
  featuresList?: TenantFeature[];
  featureList?: TenantFeature[];
  whatsappConfig?: Record<string, unknown>;
  emailConfig?: Record<string, unknown>;
  stripeConfig?: Record<string, unknown>;
  status: "active" | "inactive" | "suspended";
  createdAt: string;
  updatedAt: string;
}

export interface TenantFeature {
  name: string;
  status: boolean;
}

export interface TenantSettings {
  name: string;
  brand?: string;
  /** ISO 4217 alphabetic code when returned by admin settings API */
  currency?: string;
  status: string;
  whatsappConfig?: Record<string, unknown>;
  emailConfig?: Record<string, unknown>;
  stripeConfig?: Record<string, unknown>;
}

// ── User (Client or Staff) ─────────────────────────────────────
export interface User {
  _id: string;
  tenantId: string;
  phone: string;
  countryCode: string;
  email?: string;
  name?: string;
  roles: Role[] | string[];
  type: "customer" | "staff" | "admin";
  status: "active" | "blocked";
  lastLoginAt?: string;
  fcmToken?: string;
  gender?: string;
  dob?: string;
  heightCm?: number;
  weightKg?: number;
  targetWeightKg?: number;
  goal?: string;
  activityLevel?: string;
  dietPreference?: string;
  allergies: string[];
  conditions: string[];
  createdAt: string;
  updatedAt: string;
}

// ── Role ────────────────────────────────────────────────────────
export interface Role {
  _id: string;
  tenantId: string;
  name: string;
  permissions: string[];
  createdAt: string;
  updatedAt: string;
}

export const PERMISSIONS = [
  "recipe:create",
  "recipe:publish",
  "plan:create",
  "plan:assign",
  "swap:approve",
  "customer:view",
  "customer:manage",
  "billing:view",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

// ── Recipe ──────────────────────────────────────────────────────
export interface Nutrition {
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  fiber?: number;
}

export interface Recipe {
  _id: string;
  tenantId: string;
  title: string;
  category?: string;
  prepTime?: number;
  ingredients: string[];
  steps: string[];
  cost?: number;
  nutrition: Nutrition;
  tags: string[];
  allergenFlags: string[];
  status: "draft" | "published";
  media: string[];
  createdAt: string;
  updatedAt: string;
}

// ── Meal Plan Template ──────────────────────────────────────────
export interface MealInPlan {
  slot: string;
  recipeId: string;
  portion?: number;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
}

export interface DayInPlan {
  dayOfWeek?: number;
  label?: string;
  meals: MealInPlan[];
}

export interface PlanStructure {
  days: DayInPlan[];
}

export type PricingTiersByDuration = Record<string, number>;

export interface PlanPricing {
  breakfast?: PricingTiersByDuration;
  lunch?: PricingTiersByDuration;
  dinner?: PricingTiersByDuration;
}

export interface MealPlanTemplate {
  _id: string;
  tenantId: string;
  title: string;
  goalType?: string;
  dietType?: string;
  /** Cover image URL (set via multipart upload or returned from API). */
  coverImageUrl?: string;
  structure: PlanStructure;
  pricing?: PlanPricing;
  createdAt: string;
  updatedAt: string;
}

// ── Plan Assignment ─────────────────────────────────────────────
export interface PlanAssignment {
  _id: string;
  tenantId: string;
  userId: string | User;
  templateId?: string | MealPlanTemplate;
  planSnapshot?: Record<string, unknown>;
  startDate: string;
  endDate: string;
  status: "active" | "expired" | "paused";
  createdBy?: string | User;
  createdAt: string;
  updatedAt: string;
}

// ── Subscription ────────────────────────────────────────────────
export interface Subscription {
  _id: string;
  tenantId: string;
  userId: string | User;
  templateId: string | MealPlanTemplate;
  amount: number;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  type: "one-time" | "recurring";
  status: "active" | "past_due" | "canceled" | "expired";
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
  createdAt: string;
  updatedAt: string;
}

// ── Entitlement ─────────────────────────────────────────────────
export interface Entitlement {
  _id: string;
  tenantId: string;
  userId: string;
  access: "full" | "read-only";
  validTill: string;
  createdAt: string;
  updatedAt: string;
}

// ── Meal Tracking ───────────────────────────────────────────────
export interface MealTracking {
  _id: string;
  tenantId: string;
  userId: string;
  subscriptionId: string;
  templateId: string;
  date: string;
  dayIndex: number;
  mealSlot: string;
  recipeId: string;
  status: "completed" | "skipped";
  plannedCalories: number;
  plannedProtein: number;
  plannedCarbs: number;
  plannedFat: number;
  completedAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ── Meal Confirmation ───────────────────────────────────────────
export interface MealConfirmation {
  _id: string;
  tenantId: string;
  userId: string;
  date: string;
  mealSlot: string;
  planItemId: string;
  status: "confirmed" | "skipped";
  notes?: string;
  timestamp: string;
  createdAt: string;
  updatedAt: string;
}

// ── Swap Request ────────────────────────────────────────────────
export interface SwapRequest {
  _id: string;
  tenantId: string;
  userId: string;
  planItemId: string;
  requestedRecipeId?: string;
  requestedCategory?: string;
  reason?: string;
  status: "pending" | "approved" | "rejected";
  requestedAt: string;
  decidedAt?: string;
  decidedBy?: string;
  createdAt: string;
  updatedAt: string;
}

// ── Macro Suggestion ────────────────────────────────────────────
export interface MacroSuggestion {
  _id: string;
  tenantId: string;
  userId: string;
  profileVersion: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  method?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

// ── Exercise (Global) ───────────────────────────────────────────
export interface Exercise {
  _id: string;
  bodyPart: string;
  equipment: string;
  id: string;
  name: string;
  target: string;
  secondaryMuscles: string[];
  instructions: string[];
  description: string;
  difficulty: "beginner" | "intermediate" | "expert";
  category: string;
  admin: boolean;
  createdBy?: string;
  videoLink?: string;
}

// ── Workout ─────────────────────────────────────────────────────
export interface WorkoutSet {
  reps?: number;
  weight?: number;
  time?: number;
}

export interface ExerciseItem {
  exercise: string | Exercise;
  sets: WorkoutSet[];
  restTime: number;
}

export interface Workout {
  _id: string;
  tenantId: string;
  title: string;
  description: string;
  guidelines: string;
  image: string;
  mode: "daily" | "weekly" | "monthly";
  admin: boolean;
  category: string;
  subcategory: string;
  createdBy?: string;
  clients: string[];
  exercises: Record<string, ExerciseItem[]>;
  createdAt: string;
  updatedAt: string;
}

// ── Client Workout Mapping ──────────────────────────────────────
export interface WorkoutDateLog {
  date: string;
  exercises: unknown[];
  isCompleted: boolean;
  completedAt?: string;
  notes: string;
}

export interface ClientWorkoutMapping {
  _id: string;
  tenantId: string;
  client: string | User;
  workout?: string | Workout;
  workoutDates: WorkoutDateLog[];
  createdAt: string;
  updatedAt: string;
}

// ── Formula Config ──────────────────────────────────────────────
export interface FormulaConfig {
  _id: string;
  tenantId: string;
  name: string;
  type: "BMR" | "TDEE" | "macros";
  config: Record<string, unknown>;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

// ── Notification Template ───────────────────────────────────────
export interface NotificationTemplate {
  _id: string;
  tenantId: string;
  channel: "whatsapp" | "email";
  templateId?: string;
  subject?: string;
  variables: string[];
  createdAt: string;
  updatedAt: string;
}

// ── Notification Log ────────────────────────────────────────────
export interface NotificationLog {
  _id: string;
  tenantId: string;
  userId: string;
  channel: string;
  templateRef: string;
  payloadSnapshot: Record<string, unknown>;
  status: "queued" | "sent" | "failed";
  providerMessageId?: string;
  createdAt: string;
  updatedAt: string;
}

// ── Approval Log ────────────────────────────────────────────────
export interface ApprovalLog {
  _id: string;
  tenantId: string;
  entityType: "swap" | "plan" | "recipe";
  entityId: string;
  action: string;
  by: string | User;
  at: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ── Consultation ────────────────────────────────────────────────
export interface Consultation {
  _id: string;
  tenantId: string;
  userId: string;
  scheduledAt?: string;
  status: "scheduled" | "completed" | "cancelled" | "no_show";
  createdAt: string;
  updatedAt: string;
}

// ── Order ───────────────────────────────────────────────────────
export interface Order {
  _id: string;
  amount: number;
  currency: string;
  status: "CREATED" | "PENDING" | "PAID" | "FAILED" | "CANCELED";
  templateId: string;
  productName?: string;
  stripeCheckoutSessionId?: string;
  stripePaymentIntentId?: string;
  userId?: string;
  tenantId?: string;
  createdAt: string;
  updatedAt: string;
}

// ── Dashboard ───────────────────────────────────────────────────
export interface DashboardData {
  users: number;
  activeSubscriptions: number;
  confirmationsLast7Days: number;
}

export interface ReportsData {
  userCount: number;
  activeSubscriptions: number;
}

export interface AnalyticsData {
  totalMealConfirmations: number;
}

// ── User Address ────────────────────────────────────────────────
export interface UserAddress {
  _id: string;
  tenantId: string;
  userId: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode?: string;
  country?: string;
  label?: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}
