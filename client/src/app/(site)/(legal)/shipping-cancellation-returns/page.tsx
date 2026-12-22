import { ContentPage, contentMetadata } from "@/components/sections/content-page";

export const generateMetadata = () => contentMetadata("shipping-cancellation-returns");

export default function Page() {
  return (
    <ContentPage slug="shipping-cancellation-returns" crumb="Shipping, cancellation and returns" />
  );
}
