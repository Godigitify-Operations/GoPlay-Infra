import { ContentPage, contentMetadata } from "@/components/site/content-page";

export const generateMetadata = () => contentMetadata("terms");

export default function Page() {
  return <ContentPage slug="terms" crumb="Terms and conditions" />;
}
