/** Shared sample pincode lookup until GET /api/proxy/shop/pincode/{pin} is wired. */
const PINCODE_DIRECTORY: Record<string, { city: string; state: string }> = {
  "452001": { city: "Indore", state: "Madhya Pradesh" },
  "452010": { city: "Indore", state: "Madhya Pradesh" },
  "302001": { city: "Jaipur", state: "Rajasthan" },
  "110001": { city: "New Delhi", state: "Delhi" },
  "400001": { city: "Mumbai", state: "Maharashtra" },
  "560001": { city: "Bengaluru", state: "Karnataka" },
  "500001": { city: "Hyderabad", state: "Telangana" },
  "411001": { city: "Pune", state: "Maharashtra" },
};

export function lookupPincode(
  pin: string,
): { city: string; state: string } | null {
  return PINCODE_DIRECTORY[pin.trim()] ?? null;
}

export function getPincodeCityLabel(pin: string): string {
  return lookupPincode(pin)?.city ?? "India";
}
