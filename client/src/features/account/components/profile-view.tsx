"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { routes } from "@/config/routes";
import { DevSampleText } from "@/components/shared/dev-sample-text";
import { DevTodoChip } from "@/components/shared/dev-todo-chip";
import { cn } from "@/lib/utils";

import {
  deleteAccountData,
  updateAccountProfile,
  useAccountProfile,
} from "../account-store";

type EditKey =
  | null
  | "fullName"
  | "email"
  | "phone"
  | "organisation"
  | "password"
  | "delete";

export function ProfileView() {
  const router = useRouter();
  const profile = useAccountProfile();

  const [editing, setEditing] = useState<EditKey>(null);
  const [draft, setDraft] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [pw1, setPw1] = useState("");
  const [pw2, setPw2] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function showNotice(msg: string) {
    setNotice(msg);
    window.setTimeout(() => setNotice((curr) => (curr === msg ? null : curr)), 3600);
  }

  function closeEdit() {
    setEditing(null);
    setDraft("");
    setNewEmail("");
    setOtpSent(false);
    setOtp("");
    setPw1("");
    setPw2("");
    setError(null);
  }

  function saveSimpleField(key: "fullName" | "phone" | "organisation") {
    const val = draft.trim();
    if (!val) {
      setError("This field cannot be empty.");
      return;
    }
    if (key === "phone" && val.replace(/\D/g, "").length !== 10) {
      setError("Enter a 10-digit mobile number.");
      return;
    }
    updateAccountProfile({
      [key]: key === "phone" ? val.replace(/\D/g, "") : val,
    });
    showNotice("Profile updated.");
    closeEdit();
  }

  function handleSendEmailCode() {
    const cleaned = newEmail.trim();
    if (!cleaned.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    setError(null);
    setOtpSent(true);
    setOtp("");
  }

  function handleVerifyEmailChange() {
    if (otp.replace(/\D/g, "").length !== 6) {
      setError("Enter the 6-digit code sent to the new email.");
      return;
    }
    updateAccountProfile({ email: newEmail.trim() });
    showNotice("Email updated and verified.");
    closeEdit();
  }

  function handleSavePassword() {
    if (pw1.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (pw1 !== pw2) {
      setError("Passwords do not match.");
      return;
    }
    updateAccountProfile({ hasPassword: true });
    showNotice(profile.hasPassword ? "Password updated." : "Password set.");
    closeEdit();
  }

  function handleLogoutEverywhere() {
    updateAccountProfile({ deviceCount: 1 });
    showNotice("Logged out of all other devices.");
  }

  function handleConfirmDelete() {
    if (otp.replace(/\D/g, "").length !== 6) {
      setError("Enter the 6-digit verification code sent to your email.");
      return;
    }
    deleteAccountData();
    router.replace(routes.home);
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[30px] leading-tight font-extrabold tracking-[-0.03em] text-goplay-ink sm:text-[34px]">
          Profile and security
        </h1>
        <p className="mt-1 text-[14.5px] text-[#4A5B73]">
          Your details, how you log in, and what we send you.
        </p>
      </div>

      {notice && (
        <p
          role="status"
          className="rounded-[12px] bg-[#EEF9EB] px-4 py-2.5 text-[13px] font-bold text-[#146E00]"
        >
          {notice}
        </p>
      )}

      {/* 1. Personal details */}
      <section
        aria-labelledby="prof-personal-heading"
        className="acc-rise rounded-[22px] border border-[#E6ECF2] bg-white p-5 sm:p-6"
      >
        <h2
          id="prof-personal-heading"
          className="text-[11px] font-extrabold tracking-[0.14em] text-[#64748B] uppercase"
        >
          Personal details
        </h2>

        <div className="mt-3 divide-y divide-[#EDF1F5]">
          {/* Full name */}
          <div className="py-3.5">
            <div className="flex flex-col gap-1 sm:grid sm:grid-cols-[160px_1fr_auto] sm:items-center sm:gap-4">
              <span className="text-[13px] font-bold text-[#4A5B73]">
                Full name
              </span>
              <span className="text-[14.5px] font-extrabold text-goplay-ink">
                {profile.fullName}
              </span>
              <button
                type="button"
                onClick={() => {
                  setEditing("fullName");
                  setDraft(profile.fullName);
                  setError(null);
                }}
                className="w-fit cursor-pointer text-[13px] font-bold text-goplay-blue hover:underline"
              >
                Edit
              </button>
            </div>
            {editing === "fullName" && (
              <div className="co-step-in mt-3 flex flex-wrap items-end gap-2.5 sm:pl-[176px]">
                <label className="flex flex-1 flex-col gap-1 min-w-[200px]">
                  <span className="text-[12px] font-bold text-goplay-ink">
                    New full name
                  </span>
                  <input
                    type="text"
                    value={draft}
                    aria-describedby={error ? "prof-err" : undefined}
                    onChange={(e) => setDraft(e.target.value)}
                    className="h-10 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-goplay-ink outline-none focus:border-goplay-blue"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => saveSimpleField("fullName")}
                  className="inline-flex h-10 cursor-pointer items-center rounded-full bg-goplay-ink px-5 text-[13px] font-extrabold text-white"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={closeEdit}
                  className="inline-flex h-10 cursor-pointer items-center rounded-full border border-[#DCE3EA] px-4 text-[13px] font-bold text-[#4A5B73]"
                >
                  Cancel
                </button>
                {error && (
                  <p id="prof-err" role="alert" className="w-full text-[12px] font-bold text-goplay-red">
                    {error}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Email */}
          <div className="py-3.5">
            <div className="flex flex-col gap-1 sm:grid sm:grid-cols-[160px_1fr_auto] sm:items-center sm:gap-4">
              <span className="text-[13px] font-bold text-[#4A5B73]">
                Email
              </span>
              <span className="flex flex-wrap items-center gap-2 text-[14.5px] font-extrabold text-goplay-ink">
                <span className="break-all">{profile.email}</span>
                <span className="rounded-full bg-[#EEF9EB] px-2.5 py-0.5 text-[11px] font-extrabold text-[#146E00]">
                  Verified
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setEditing("email");
                  setNewEmail("");
                  setOtpSent(false);
                  setError(null);
                }}
                className="w-fit cursor-pointer text-[13px] font-bold text-goplay-blue hover:underline"
              >
                Change
              </button>
            </div>
            {editing === "email" && (
              <div className="co-step-in mt-3 flex flex-col gap-2.5 rounded-[14px] bg-[#F8FAFC] p-3.5 sm:ml-[176px]">
                {!otpSent ? (
                  <>
                    <label className="flex flex-col gap-1">
                      <span className="text-[12px] font-bold text-goplay-ink">
                        New email address
                      </span>
                      <input
                        type="email"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        placeholder="new.email@example.com"
                        className="h-10 max-w-[320px] rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] outline-none focus:border-goplay-blue"
                      />
                    </label>
                    <p className="text-[12px] text-[#64748B]">
                      We send a 6-digit code to verify before updating.
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleSendEmailCode}
                        className="inline-flex h-10 cursor-pointer items-center rounded-full bg-goplay-ink px-5 text-[13px] font-extrabold text-white"
                      >
                        Send code
                      </button>
                      <button
                        type="button"
                        onClick={closeEdit}
                        className="inline-flex h-10 cursor-pointer items-center rounded-full border border-[#DCE3EA] bg-white px-4 text-[13px] font-bold text-[#4A5B73]"
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <label className="flex flex-col gap-1">
                      <span className="text-[12px] font-bold text-goplay-ink">
                        6-digit code sent to {newEmail}
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otp}
                        onChange={(e) =>
                          setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                        }
                        placeholder="123456"
                        className="h-10 max-w-[180px] rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[14px] font-bold tracking-widest outline-none focus:border-goplay-blue"
                      />
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleVerifyEmailChange}
                        className="inline-flex h-10 cursor-pointer items-center rounded-full bg-goplay-ink px-5 text-[13px] font-extrabold text-white"
                      >
                        Verify and save
                      </button>
                      <button
                        type="button"
                        onClick={closeEdit}
                        className="inline-flex h-10 cursor-pointer items-center rounded-full border border-[#DCE3EA] bg-white px-4 text-[13px] font-bold text-[#4A5B73]"
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                )}
                {error && (
                  <p role="alert" className="text-[12px] font-bold text-goplay-red">
                    {error}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Mobile */}
          <div className="py-3.5">
            <div className="flex flex-col gap-1 sm:grid sm:grid-cols-[160px_1fr_auto] sm:items-center sm:gap-4">
              <span className="text-[13px] font-bold text-[#4A5B73]">
                Mobile
              </span>
              <span className="text-[14.5px] font-extrabold text-goplay-ink tabular-nums">
                {profile.phone}
              </span>
              <button
                type="button"
                onClick={() => {
                  setEditing("phone");
                  setDraft(profile.phone);
                  setError(null);
                }}
                className="w-fit cursor-pointer text-[13px] font-bold text-goplay-blue hover:underline"
              >
                Edit
              </button>
            </div>
            {editing === "phone" && (
              <div className="co-step-in mt-3 flex flex-wrap items-end gap-2.5 sm:pl-[176px]">
                <label className="flex flex-1 flex-col gap-1 min-w-[180px]">
                  <span className="text-[12px] font-bold text-goplay-ink">
                    Mobile number
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={draft}
                    onChange={(e) =>
                      setDraft(e.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    className="h-10 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] outline-none focus:border-goplay-blue"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => saveSimpleField("phone")}
                  className="inline-flex h-10 cursor-pointer items-center rounded-full bg-goplay-ink px-5 text-[13px] font-extrabold text-white"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={closeEdit}
                  className="inline-flex h-10 cursor-pointer items-center rounded-full border border-[#DCE3EA] px-4 text-[13px] font-bold text-[#4A5B73]"
                >
                  Cancel
                </button>
                {error && (
                  <p role="alert" className="w-full text-[12px] font-bold text-goplay-red">
                    {error}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Buying for */}
          <div className="py-3.5">
            <div className="flex flex-col gap-1 sm:grid sm:grid-cols-[160px_1fr_auto] sm:items-center sm:gap-4">
              <span className="text-[13px] font-bold text-[#4A5B73]">
                Buying for
              </span>
              <span className="text-[14.5px] font-extrabold text-goplay-ink">
                {profile.organisation}
              </span>
              <button
                type="button"
                onClick={() => {
                  setEditing("organisation");
                  setDraft(profile.organisation);
                  setError(null);
                }}
                className="w-fit cursor-pointer text-[13px] font-bold text-goplay-blue hover:underline"
              >
                Edit
              </button>
            </div>
            {editing === "organisation" && (
              <div className="co-step-in mt-3 flex flex-wrap items-end gap-2.5 sm:pl-[176px]">
                <label className="flex flex-1 flex-col gap-1 min-w-[200px]">
                  <span className="text-[12px] font-bold text-goplay-ink">
                    Organisation / school name
                  </span>
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    className="h-10 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] outline-none focus:border-goplay-blue"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => saveSimpleField("organisation")}
                  className="inline-flex h-10 cursor-pointer items-center rounded-full bg-goplay-ink px-5 text-[13px] font-extrabold text-white"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={closeEdit}
                  className="inline-flex h-10 cursor-pointer items-center rounded-full border border-[#DCE3EA] px-4 text-[13px] font-bold text-[#4A5B73]"
                >
                  Cancel
                </button>
                {error && (
                  <p role="alert" className="w-full text-[12px] font-bold text-goplay-red">
                    {error}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Log in and security */}
      <section
        aria-labelledby="prof-security-heading"
        className="acc-rise rounded-[22px] border border-[#E6ECF2] bg-white p-5 sm:p-6"
      >
        <h2
          id="prof-security-heading"
          className="text-[11px] font-extrabold tracking-[0.14em] text-[#64748B] uppercase"
        >
          Log in and security
        </h2>

        <div className="mt-3 divide-y divide-[#EDF1F5]">
          <div className="flex flex-col gap-1 py-3.5 sm:grid sm:grid-cols-[160px_1fr_auto] sm:items-center sm:gap-4">
            <span className="text-[13px] font-bold text-[#4A5B73]">
              Log in method
            </span>
            <span className="text-[14.5px] font-extrabold text-goplay-ink">
              Email code (no password needed)
            </span>
            <span className="hidden sm:block" />
          </div>

          <div className="py-3.5">
            <div className="flex flex-col gap-1 sm:grid sm:grid-cols-[160px_1fr_auto] sm:items-center sm:gap-4">
              <span className="text-[13px] font-bold text-[#4A5B73]">
                Password
              </span>
              <span className="text-[14.5px] font-extrabold text-goplay-ink">
                {profile.hasPassword ? "Set" : "Not set"}
              </span>
              <button
                type="button"
                onClick={() => {
                  setEditing("password");
                  setPw1("");
                  setPw2("");
                  setError(null);
                }}
                className="w-fit cursor-pointer text-[13px] font-bold text-goplay-blue hover:underline"
              >
                {profile.hasPassword ? "Change" : "Set a password"}
              </button>
            </div>
            {editing === "password" && (
              <div className="co-step-in mt-3 flex flex-col gap-3 rounded-[14px] bg-[#F8FAFC] p-3.5 sm:ml-[176px]">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-bold text-goplay-ink">
                      New password (min 8 characters)
                    </span>
                    <input
                      type="password"
                      value={pw1}
                      onChange={(e) => setPw1(e.target.value)}
                      className="h-10 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] outline-none focus:border-goplay-blue"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-bold text-goplay-ink">
                      Repeat password
                    </span>
                    <input
                      type="password"
                      value={pw2}
                      onChange={(e) => setPw2(e.target.value)}
                      className="h-10 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] outline-none focus:border-goplay-blue"
                    />
                  </label>
                </div>
                {error && (
                  <p role="alert" className="text-[12px] font-bold text-goplay-red">
                    {error}
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleSavePassword}
                    className="inline-flex h-10 cursor-pointer items-center rounded-full bg-goplay-ink px-5 text-[13px] font-extrabold text-white"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={closeEdit}
                    className="inline-flex h-10 cursor-pointer items-center rounded-full border border-[#DCE3EA] bg-white px-4 text-[13px] font-bold text-[#4A5B73]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1 py-3.5 sm:grid sm:grid-cols-[160px_1fr_auto] sm:items-center sm:gap-4">
            <span className="text-[13px] font-bold text-[#4A5B73]">
              Devices
            </span>
            <span className="text-goplay-ink font-extrabold">
              Logged in on {profile.deviceCount}{" "}
              {profile.deviceCount === 1 ? "device" : "devices"}
              <DevSampleText className="font-semibold text-[#64748B]">
                {" "}
                · sample
              </DevSampleText>
            </span>
            <button
              type="button"
              onClick={handleLogoutEverywhere}
              className="w-fit cursor-pointer text-[13px] font-bold text-goplay-blue hover:underline"
            >
              Log out everywhere
            </button>
          </div>
        </div>
      </section>

      {/* 3. Messages we send you */}
      <section
        aria-labelledby="prof-prefs-heading"
        className="acc-rise rounded-[22px] border border-[#E6ECF2] bg-white p-5 sm:p-6"
      >
        <h2
          id="prof-prefs-heading"
          className="text-[11px] font-extrabold tracking-[0.14em] text-[#64748B] uppercase"
        >
          Messages we send you
        </h2>

        <div className="mt-3 divide-y divide-[#EDF1F5]">
          <div className="flex items-center justify-between gap-4 py-3.5">
            <div>
              <p className="text-[14px] font-extrabold text-goplay-ink">
                Order updates
              </p>
              <p className="text-[12.5px] text-[#64748B]">
                Email for every order step. Always on.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked="true"
              aria-disabled="true"
              aria-label="Order updates (always on)"
              className="relative inline-flex h-[24px] w-[42px] shrink-0 cursor-not-allowed items-center rounded-full bg-goplay-green opacity-75"
            >
              <span className="size-[18px] translate-x-[21px] rounded-full bg-white shadow-xs" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 py-3.5">
            <div>
              <p className="text-[14px] font-extrabold text-goplay-ink">
                WhatsApp updates
              </p>
              <p className="text-[12.5px] text-[#64748B]">
                Shipping and delivery messages <DevTodoChip label="TODO" />
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={profile.prefs.whatsappUpdates}
              aria-label="WhatsApp updates"
              onClick={() =>
                updateAccountProfile((prev) => ({
                  ...prev,
                  prefs: {
                    ...prev.prefs,
                    whatsappUpdates: !prev.prefs.whatsappUpdates,
                  },
                }))
              }
              className={cn(
                "relative inline-flex h-[24px] w-[42px] shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200",
                profile.prefs.whatsappUpdates ? "bg-goplay-green" : "bg-[#CBD5E1]",
              )}
            >
              <span
                className={cn(
                  "size-[18px] rounded-full bg-white shadow-xs transition-transform duration-200",
                  profile.prefs.whatsappUpdates
                    ? "translate-x-[21px]"
                    : "translate-x-[3px]",
                )}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 py-3.5">
            <div>
              <p className="text-[14px] font-extrabold text-goplay-ink">
                Offers and new products
              </p>
              <p className="text-[12.5px] text-[#64748B]">
                Now and then, never daily.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={profile.prefs.offersAndNew}
              aria-label="Offers and new products"
              onClick={() =>
                updateAccountProfile((prev) => ({
                  ...prev,
                  prefs: {
                    ...prev.prefs,
                    offersAndNew: !prev.prefs.offersAndNew,
                  },
                }))
              }
              className={cn(
                "relative inline-flex h-[24px] w-[42px] shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200",
                profile.prefs.offersAndNew ? "bg-goplay-green" : "bg-[#CBD5E1]",
              )}
            >
              <span
                className={cn(
                  "size-[18px] rounded-full bg-white shadow-xs transition-transform duration-200",
                  profile.prefs.offersAndNew
                    ? "translate-x-[21px]"
                    : "translate-x-[3px]",
                )}
              />
            </button>
          </div>
        </div>
      </section>

      {/* 4. Delete account */}
      <section
        aria-labelledby="prof-delete-heading"
        className="acc-rise rounded-[22px] border border-[#E6ECF2] bg-white p-5 sm:p-6"
      >
        <h2
          id="prof-delete-heading"
          className="text-[16px] font-extrabold text-goplay-ink"
        >
          Delete account
        </h2>
        <p className="mt-1 text-[13.5px] text-[#4A5B73]">
          Removes your profile and addresses. Order records stay for tax rules{" "}
          <DevTodoChip label="TODO years" />.
        </p>

        {editing !== "delete" ? (
          <button
            type="button"
            onClick={() => {
              setEditing("delete");
              setOtp("");
              setOtpSent(true);
              setError(null);
            }}
            className="mt-4 inline-flex h-10 cursor-pointer items-center rounded-[12px] border border-goplay-red/40 bg-white px-4 text-[13px] font-bold text-goplay-red hover:bg-[#FDECEC]"
          >
            Delete account
          </button>
        ) : (
          <div className="co-step-in mt-4 flex flex-col gap-3 rounded-[14px] border border-[#F5C2C7] bg-[#FFF5F5] p-4">
            <p className="text-[13px] font-semibold text-[#7F1D1D]">
              Enter the 6-digit code sent to <strong>{profile.email}</strong> to
              confirm deleting your account.
            </p>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              aria-label="Verification code to delete account"
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="123456"
              className="h-10 max-w-[180px] rounded-[10px] border border-goplay-red/40 bg-white px-3 text-[14px] font-bold tracking-widest outline-none"
            />
            {error && (
              <p role="alert" className="text-[12px] font-bold text-goplay-red">
                {error}
              </p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="inline-flex h-10 cursor-pointer items-center rounded-full bg-goplay-red px-5 text-[13px] font-extrabold text-white hover:bg-[#C81B26]"
              >
                Confirm delete
              </button>
              <button
                type="button"
                onClick={closeEdit}
                className="inline-flex h-10 cursor-pointer items-center rounded-full border border-[#DCE3EA] bg-white px-4 text-[13px] font-bold text-[#4A5B73]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
