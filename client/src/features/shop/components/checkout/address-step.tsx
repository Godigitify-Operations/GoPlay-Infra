"use client";

import { useState } from "react";
import { LuPlus } from "react-icons/lu";

import { lookupPincode } from "@/lib/pincode";
import {
  SAMPLE_ADDRESSES,
  type GstDetails,
  type SavedAddress,
} from "@/lib/shop-types";
import { cn } from "@/lib/utils";

import { savePincode } from "../../cart-store";

export { SAMPLE_ADDRESSES, type GstDetails, type SavedAddress };

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

type AddressStepProps = {
  addresses: SavedAddress[];
  selectedId: string;
  onSelectAddress: (id: string) => void;
  onAddAddress: (addr: SavedAddress) => void;
  onUpdateAddress?: (addr: SavedAddress) => void;
  gst: GstDetails;
  onChangeGst: (next: GstDetails) => void;
  onDeliverHere: (addr: SavedAddress) => void;
  firstFieldRef?: React.RefObject<HTMLInputElement | null>;
};

export function AddressStep({
  addresses,
  selectedId,
  onSelectAddress,
  onAddAddress,
  onUpdateAddress,
  gst,
  onChangeGst,
  onDeliverHere,
  firstFieldRef,
}: AddressStepProps) {
  const [addingNew, setAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [pincode, setPincode] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [line1, setLine1] = useState("");
  const [landmark, setLandmark] = useState("");
  const [tag, setTag] = useState<"SCHOOL" | "OFFICE" | "HOME">("SCHOOL");

  function handlePinChange(raw: string) {
    const clean = raw.replace(/\D/g, "").slice(0, 6);
    setPincode(clean);
    const match = lookupPincode(clean);
    if (match) {
      setCity(match.city);
      setStateName(match.state);
    }
  }

  function startEdit(addr: SavedAddress) {
    setEditingId(addr.id);
    setAddingNew(true);
    setFullName(addr.placeName);
    setPhone(addr.phone);
    setPincode(addr.pincode);
    setCity(addr.city);
    setStateName(addr.state);
    setLine1(addr.line1);
    setLandmark(addr.line2);
    setTag(addr.label);
    setError(null);
  }

  function resetForm() {
    setEditingId(null);
    setAddingNew(false);
    setFullName("");
    setPhone("");
    setPincode("");
    setCity("");
    setStateName("");
    setLine1("");
    setLandmark("");
    setTag("SCHOOL");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (gst.enabled) {
      const cleanGstin = gst.gstin.trim().toUpperCase();
      if (!GSTIN_REGEX.test(cleanGstin)) {
        setError("Enter a valid 15-character GSTIN.");
        return;
      }
      if (!gst.businessName.trim()) {
        setError("Enter your business or school name for the GST invoice.");
        return;
      }
    }

    if (addingNew) {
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
      if (editingId && onUpdateAddress) {
        const updated: SavedAddress = {
          id: editingId,
          label: tag,
          placeName: fullName.trim(),
          line1: line1.trim(),
          line2: landmark.trim(),
          city: city.trim() || "Indore",
          state: stateName.trim() || "Madhya Pradesh",
          pincode,
          contactName: fullName.trim(),
          phone: cleanPhone,
        };
        onUpdateAddress(updated);
        savePincode(pincode);
        resetForm();
        onDeliverHere(updated);
        return;
      }
      const newAddr: SavedAddress = {
        id: `addr_${Date.now().toString(36)}`,
        label: tag,
        placeName: fullName.trim(),
        line1: line1.trim(),
        line2: landmark.trim(),
        city: city.trim() || "Indore",
        state: stateName.trim() || "Madhya Pradesh",
        pincode,
        contactName: fullName.trim(),
        phone: cleanPhone,
      };
      onAddAddress(newAddr);
      savePincode(pincode);
      resetForm();
      onDeliverHere(newAddr);
      return;
    }

    const chosen = addresses.find((a) => a.id === selectedId);
    if (!chosen) {
      setError("Choose a delivery address.");
      return;
    }
    if (chosen.pincode.startsWith("999")) {
      setError("We don't deliver to this pincode yet. Choose another address.");
      return;
    }
    savePincode(chosen.pincode);
    onDeliverHere(chosen);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2.5">
        <legend className="sr-only">Saved delivery addresses</legend>
        {addresses.map((addr, idx) => {
          const undeliverable = addr.pincode.startsWith("999");
          const active = !addingNew && selectedId === addr.id;
          return (
            <label
              key={addr.id}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-[16px] border-2 p-4 transition-colors",
                undeliverable
                  ? "cursor-not-allowed border-[#E6ECF2] bg-[#F8FAFC] opacity-65"
                  : active
                    ? "border-goplay-blue bg-[#F5F8FF]"
                    : "border-[#E3E9EF] bg-white hover:border-[#CBD5E1]",
              )}
            >
              <input
                ref={idx === 0 ? firstFieldRef : undefined}
                type="radio"
                name="delivery-address"
                disabled={undeliverable}
                checked={active}
                onChange={() => {
                  setAddingNew(false);
                  onSelectAddress(addr.id);
                  setError(null);
                }}
                className="mt-1 size-4 accent-goplay-blue"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[14.5px] font-extrabold text-goplay-ink">
                      {addr.placeName}
                    </span>
                    <span className="rounded bg-[#EEF2F6] px-1.5 py-0.5 text-[10px] font-extrabold tracking-[0.06em] text-[#4A5B73]">
                      {addr.label}
                    </span>
                  </div>
                  {onUpdateAddress && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        startEdit(addr);
                      }}
                      className="shrink-0 cursor-pointer text-[12.5px] font-bold text-goplay-blue hover:underline"
                    >
                      Edit
                    </button>
                  )}
                </div>
                <p className="mt-1 text-[13px] leading-snug text-[#4A5B73]">
                  {addr.line1}
                  {addr.line2 ? `, ${addr.line2}` : ""}
                  <br />
                  {addr.city}, {addr.state} — {addr.pincode}
                </p>
                <p className="mt-1.5 text-[12.5px] font-semibold text-goplay-ink">
                  {addr.contactName} · +91 {addr.phone}
                </p>
                {undeliverable && (
                  <p className="mt-1 text-[12px] font-bold text-goplay-red">
                    We don&apos;t deliver here yet
                  </p>
                )}
              </div>
            </label>
          );
        })}
      </fieldset>

      {/* Add new address toggle */}
      {!addingNew ? (
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setAddingNew(true);
            setError(null);
          }}
          className="inline-flex h-11 w-fit cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-goplay-blue px-4 text-[13px] font-bold text-goplay-blue hover:bg-[#F5F8FF]"
        >
          <LuPlus aria-hidden className="size-4" />
          <span>Add a new address</span>
        </button>
      ) : (
        <div className="co-step-in rounded-[18px] border border-[#DCE3EA] bg-[#F8FAFC] p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[14px] font-extrabold text-goplay-ink">
              {editingId ? "Edit address" : "New delivery address"}
            </p>
            <button
              type="button"
              onClick={resetForm}
              className="cursor-pointer text-[12.5px] font-bold text-[#4A5B73] hover:text-goplay-ink"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-bold text-goplay-ink">
                Full name
              </span>
              <input
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ravi Sharma"
                className="h-10 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-goplay-ink outline-none focus:border-goplay-blue"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-bold text-goplay-ink">
                Mobile number{" "}
                <span className="font-normal text-[#8A96A5]">
                  (For the courier only.)
                </span>
              </span>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) =>
                  setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                }
                placeholder="10-digit mobile"
                className="h-10 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-goplay-ink outline-none focus:border-goplay-blue"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-bold text-goplay-ink">
                Pincode
              </span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => handlePinChange(e.target.value)}
                placeholder="6-digit pincode"
                className="h-10 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-goplay-ink outline-none focus:border-goplay-blue"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-bold text-goplay-ink">
                  City
                </span>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="h-10 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-goplay-ink outline-none focus:border-goplay-blue"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-bold text-goplay-ink">
                  State
                </span>
                <input
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="State"
                  className="h-10 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-goplay-ink outline-none focus:border-goplay-blue"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-[12px] font-bold text-goplay-ink">
                Address (house / building, street, area)
              </span>
              <input
                type="text"
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                placeholder="Plot / flat number, street, area"
                className="h-10 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-goplay-ink outline-none focus:border-goplay-blue"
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
                placeholder="Near school gate, park, etc."
                className="h-10 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-goplay-ink outline-none focus:border-goplay-blue"
              />
            </label>
          </div>

          <div className="mt-3">
            <span className="text-[12px] font-bold text-goplay-ink">
              Save as
            </span>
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
        </div>
      )}

      {/* GST Invoice toggle */}
      <div className="rounded-[16px] border border-[#E6ECF2] bg-[#F8FAFC] p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[13.5px] font-extrabold text-goplay-ink">
              Need a GST invoice?
            </p>
            <p className="text-[12px] text-[#64748B]">
              For schools, academies and companies.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={gst.enabled}
            aria-label="Need a GST invoice"
            onClick={() => onChangeGst({ ...gst, enabled: !gst.enabled })}
            className={cn(
              "relative inline-flex h-[24px] w-[42px] shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200",
              gst.enabled ? "bg-goplay-green" : "bg-[#CBD5E1]",
            )}
          >
            <span
              className={cn(
                "size-[18px] rounded-full bg-white shadow-xs transition-transform duration-200",
                gst.enabled ? "translate-x-[21px]" : "translate-x-[3px]",
              )}
            />
          </button>
        </div>

        {gst.enabled && (
          <div className="co-step-in mt-3 grid grid-cols-1 gap-3 border-t border-[#E6ECF2] pt-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-bold text-goplay-ink">
                GSTIN (15 characters)
              </span>
              <input
                type="text"
                maxLength={15}
                value={gst.gstin}
                onChange={(e) =>
                  onChangeGst({
                    ...gst,
                    gstin: e.target.value.toUpperCase().slice(0, 15),
                  })
                }
                placeholder="23AAAAA0000A1Z5"
                className="h-10 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] font-bold text-goplay-ink uppercase outline-none focus:border-goplay-blue"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-bold text-goplay-ink">
                Business / school name
              </span>
              <input
                type="text"
                value={gst.businessName}
                onChange={(e) =>
                  onChangeGst({ ...gst, businessName: e.target.value })
                }
                placeholder="Sunrise Public School"
                className="h-10 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-goplay-ink outline-none focus:border-goplay-blue"
              />
            </label>
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="text-[12.5px] font-bold text-goplay-red">
          {error}
        </p>
      )}

      <button
        type="submit"
        id="co-address-submit"
        className="inline-flex h-12 w-fit cursor-pointer items-center justify-center rounded-full bg-goplay-ink px-7 text-[14.5px] font-extrabold text-white transition-colors hover:bg-goplay-blue"
      >
        Deliver here
      </button>
    </form>
  );
}
