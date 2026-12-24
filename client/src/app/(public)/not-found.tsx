import { EmptyState } from "@/components/sections/empty-state";
import { Section } from "@/components/sections/section";
import { routes } from "@/config/routes";
import { notFoundCopy } from "@/content/en/pages";

export default function PublicNotFound() {
  return (
    <Section>
      <EmptyState
        title={notFoundCopy.title}
        text={notFoundCopy.text}
        href={routes.home}
        action={notFoundCopy.action}
      />
    </Section>
  );
}
