import { ContentPage, contentMetadata } from "@/components/site/content-page";

export const generateMetadata = () => contentMetadata("privacy");

export default function Page() {
  return <ContentPage slug="privacy" crumb="Privacy policy" />;
}
