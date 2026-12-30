export default function AdminAuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className="font-fustat"
      style={{
        position: "relative",
        display: "flex",
        minHeight: "100svh",
        flexDirection: "column",
        alignItems: "center",
        overflowX: "hidden",
        backgroundColor: "#f4f5f8",
        padding: "0 16px 48px",
      }}
    >
      {children}
    </div>
  );
}
