import type { Metadata } from "next";

import { ProfileView } from "@/features/account/components/profile-view";

export const metadata: Metadata = {
  title: "Profile and security — My account — GoPlay Shop",
  description:
    "Update your details, login security, message preferences, or account settings.",
};

export default function ProfilePage() {
  return <ProfileView />;
}
