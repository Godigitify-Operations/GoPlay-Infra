"use client";

import { useState } from "react";

import { savePincodeShared } from "@/lib/guest-cart";
import { lookupPincode } from "@/lib/pincode";
import type { SavedAddress } from "@/lib/shop-types";
import { cn } from "@/lib/utils";

type AddressFormCardProps = {
  initial?: SavedAddress | null;
  submitLabel?: string;
  onSave: (addr: SavedAddress) => void;
  onCancel: () => void;
};

/** Shared address add/edit form reused by checkout and account pages. */
export function AddressFormCard({
  initial = null,
  submitLabel = "Save address",
  onSave,
  onCancel,
}: AddressFormCardProps) {
  const [fullName, setFullName] = useState(initial?.placeName ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [pincode, setPincode] = useState(initial?.pincode ?? "");
  const [city, setCity] = useState(initial?.city ?? "");
  const [stateName, setStateName] = useState(initial?.state ?? "");
  const [line1, setLine1] = useState(initial?.line1 ?? "");
  const [landmark, setLandmark] = useState(initial?.line2 ?? "");
  const [tag, setTag] = useState<"SCHOOL" | "OFFICE" | "HOME">(
    initial?.label ?? "SCHOOL",
  );
  const [error, setError] = useState<string | null>(null);

  function handlePinChange(raw: string) {
    const clean = raw.replace(/\D/g, "").slice(0, 6);
    setPincode(clean);
    const match = lookupPincode(clean);
    if (match) {
      setCity(match.city);
      setStateName(match.state);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!fullName.trim()) {
      setError("Enter the recipient's full name.");
      return;
    }
    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length !== 10) {
      setError("Enter a 10-digit mobile number.");
      return;
    }
    if (pincode.length !== 6) {
      setError("Enter a 6-digit pincode.");
      return;
    }
    if (pincode.startsWith("999")) {
      setError("We don't deliver to this pincode yet.");
      return;
    }
    if (!line1.trim()) {
      setError("Enter your house/building, street, and area.");
      return;
    }
    savePincodeShared(pincode);
    onSave({
      id: initial?.id ?? `addr_${Date.now().toString(36)}`,
      label: tag,
      placeName: fullName.trim(),
      line1: line1.trim(),
      line2: landmark.trim(),
      city: city.trim() || "Indore",
      state: stateName.trim() || "Madhya Pradesh",
      pincode,
      contactName: fullName.trim(),
      phone: cleanPhone,
      isDefault: initial?.isDefault,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="co-step-in rounded-[20px] border border-[#DCE3EA] bg-[#F8FAFC] p-5"
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-[15.5px] font-extrabold text-goplay-ink">
          {initial ? "Edit address" : "Add a new address"}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          className="cursor-pointer text-[13px] font-bold text-[#4A5B73] hover:text-goplay-ink"
        >
          Cancel
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-bold text-goplay-ink">
            Full name
          </span>
          <input
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Sunrise Public School"
            className="h-11 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-goplay-ink outline-none focus:border-goplay-blue"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-bold text-goplay-ink">Mobile</span>
          <input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={phone}
            onChange={(e) =>
              setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
            }
            placeholder="10-digit mobile"
            className="h-11 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-goplay-ink outline-none focus:border-goplay-blue"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-bold text-goplay-ink">Pincode</span>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={pincode}
            onChange={(e) => handlePinChange(e.target.value)}
            placeholder="6-digit pincode"
            className="h-11 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-goplay-ink outline-none focus:border-goplay-blue"
          />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-bold text-goplay-ink">City</span>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City"
              className="h-11 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-goplay-ink outline-none focus:border-goplay-blue"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-bold text-goplay-ink">State</span>
            <input
              type="text"
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              placeholder="State"
              className="h-11 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-goplay-ink outline-none focus:border-goplay-blue"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1 sm:col-span-2">
          <span className="text-[12px] font-bold text-goplay-ink">Address</span>
          <input
            type="text"
            value={line1}
            onChange={(e) => setLine1(e.target.value)}
            placeholder="Building, street, area"
            className="h-11 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-goplay-ink outline-none focus:border-goplay-blue"
          />
        </label>

        <label className="flex flex-col gap-1 sm:col-span-2">
          <span className="text-[12px] font-bold text-goplay-ink">
            Landmark{" "}
            <span className="font-normal text-[#8A96A5]">(optional)</span>
          </span>
          <input
            type="text"
            value={landmark}
            onChange={(e) => setLandmark(e.target.value)}
            placeholder="Near gate, park, etc."
            className="h-11 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-goplay-ink outline-none focus:border-goplay-blue"
          />
        </label>
      </div>

      <div className="mt-3.5">
        <span className="text-[12px] font-bold text-goplay-ink">Save as</span>
        <div className="mt-1.5 flex gap-2">
          {(["SCHOOL", "OFFICE", "HOME"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTag(t)}
              className={cn(
                "cursor-pointer rounded-full border px-3.5 py-1 text-[12px] font-bold transition-colors",
                tag === t
                  ? "border-goplay-ink bg-goplay-ink text-white"
                  : "border-[#DCE3EA] bg-white text-[#4A5B73]",
              )}
            >
              {t.charAt(0) + t.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-[12.5px] font-bold text-goplay-red">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-goplay-ink px-6 text-[13.5px] font-extrabold text-white transition-colors hover:bg-goplay-blue"
        >
          {submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-[#DCE3EA] bg-white px-5 text-[13.5px] font-bold text-goplay-ink hover:border-goplay-ink"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
