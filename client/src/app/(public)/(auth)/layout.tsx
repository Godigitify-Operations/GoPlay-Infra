export default function AuthLayout({ children }: LayoutProps<"/">) {
  return <div className="bg-muted px-5 py-12 md:py-20">{children}</div>;
}
