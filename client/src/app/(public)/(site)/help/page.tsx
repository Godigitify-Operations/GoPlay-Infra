import { redirect } from "next/navigation";

import { routes } from "@/config/routes";

export default function HelpPage() {
  redirect(routes.public.faq);
}
