export const ACTIVITY_CATEGORIES = [
  'Work',
  'Study',
  'Sleep',
  'Entertainment',
  'Exercise',
  'Social',
  'Meals',
  'Commute',
  'Hobbies',
  'Other'
] as const;

export const CATEGORY_COLORS: Record<string, string> = {
  Work: '#3b82f6',
  Study: '#8b5cf6',
  Sleep: '#6366f1',
  Entertainment: '#ec4899',
  Exercise: '#10b981',
  Social: '#f59e0b',
  Meals: '#ef4444',
  Commute: '#6b7280',
  Hobbies: '#14b8a6',
  Other: '#64748b'
};

export const MAX_MINUTES_PER_DAY = 1440;
