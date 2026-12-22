import { OurProcess } from "@/components/sections/why-us";
import { ContentPage, contentMetadata } from "@/components/site/content-page";
import { CtaBand } from "@/components/site/cta-band";
import { Section } from "@/components/site/section";

export const generateMetadata = () => contentMetadata("about");

export default function AboutPage() {
  return (
    <ContentPage
      slug="about"
      crumb="About"
      after={
        <>
          <Section tone="paper" id="process">
            <OurProcess />
          </Section>
          <CtaBand />
        </>
      }
    />
  );
}
