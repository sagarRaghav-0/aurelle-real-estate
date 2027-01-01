export default function ProjectLoading() {
  return (
    <main
      style={{
        minHeight: "100svh",
        display: "grid",
        placeItems: "center",
        background: "var(--brand-background, #19130f)",
        color: "var(--brand-foreground, #fff9ed)",
      }}
    >
      <p
        role="status"
        style={{
          fontFamily: "var(--font-outfit, sans-serif)",
          fontSize: "0.75rem",
          letterSpacing: "0.22em",
          textTransform: "uppercase",
        }}
      >
        Loading project…
      </p>
    </main>
  );
}
