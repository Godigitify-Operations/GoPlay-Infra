/** Centralized selectable lists for shop checkout & account actions (admin-managed later). */

export const POPULAR_BANKS = ["HDFC", "ICICI", "SBI", "Axis", "Kotak"] as const;

export const OTHER_BANKS = [
  "Bank of Baroda",
  "Punjab National Bank",
  "Canara Bank",
  "IndusInd Bank",
  "IDFC FIRST Bank",
] as const;

export const UPI_APPS = ["GPay", "PhonePe", "Paytm", "BHIM"] as const;

export const CANCEL_REASONS = [
  "Ordered by mistake",
  "Wrong size",
  "Found cheaper",
  "Delivery too late",
  "Other",
] as const;
