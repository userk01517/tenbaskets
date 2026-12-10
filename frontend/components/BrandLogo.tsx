interface BrandLogoProps {
  size?: number;
}

export default function BrandLogo({ size = 28 }: BrandLogoProps) {
  return (
    <span className="inline-flex items-baseline leading-none" role="img" aria-label="tenbaskets">
      <span
        aria-hidden="true"
        style={{
          fontFamily: "var(--font-display), Georgia, serif",
          fontSize: size,
          fontWeight: 600,
          color: "#D15A7B",
          letterSpacing: "-0.03em",
        }}
      >
        ten
      </span>
      <span
        aria-hidden="true"
        style={{
          fontFamily: "var(--font-display), Georgia, serif",
          fontSize: size,
          fontWeight: 400,
          color: "#FFF6F8",
          letterSpacing: "0.01em",
        }}
      >
        baskets
      </span>
    </span>
  );
}
