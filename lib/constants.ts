export const BILL_CATEGORIES = [
  "Mortgage/Rent", "Utilities", "Insurance", "Car", "Phone/Internet", "Subscriptions",
  "Groceries", "Childcare", "Debt", "Healthcare", "Savings", "Other",
];

export const STATUSES = [
  { value: "idea", label: "Idea", cls: "" },
  { value: "planned", label: "Planned", cls: "" },
  { value: "in_progress", label: "In progress", cls: "tag-active" },
  { value: "done", label: "Done", cls: "" },
] as const;

export const PRIORITIES = [
  { value: 1, label: "High" },
  { value: 2, label: "Medium" },
  { value: 3, label: "Low" },
];
