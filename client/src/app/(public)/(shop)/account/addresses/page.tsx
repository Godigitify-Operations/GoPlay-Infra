import type { Metadata } from "next";

import { AddressesView } from "@/features/account/components/addresses-view";

export const metadata: Metadata = {
  title: "Addresses — My account — GoPlay Shop",
  description: "Manage your saved school, office and home delivery addresses.",
};

export default function AddressesPage() {
  return <AddressesView />;
}
