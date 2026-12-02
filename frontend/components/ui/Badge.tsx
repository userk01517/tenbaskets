interface BadgeProps {
  label: string;
  variant?: "rose" | "gold" | "red" | "cream" | "stone" | "blue" | "purple" | "green" | "amber" | "sage" | "olive" | "beige";
}

const variants: Record<string, { background: string; color: string }> = {
  rose:   { background: "#F5DDD4", color: "#A86848" },
  gold:   { background: "#F5E8C8", color: "#8C6420" },
  green:  { background: "#F5DDD4", color: "#A86848" },   // alias
  sage:   { background: "#F5DDD4", color: "#8B6F5E" },   // alias
  olive:  { background: "#EDD9BA", color: "#2C1810" },   // alias
  beige:  { background: "#EDD9BA", color: "#8B6F5E" },   // alias
  stone:  { background: "#EDD9BA", color: "#8B6F5E" },   // alias
  amber:  { background: "#F5E8C8", color: "#8C6420" },   // alias
  cream:  { background: "#FDF6EC", color: "#8B6F5E" },
  red:    { background: "#fde8e8", color: "#9b2c2c" },
  blue:   { background: "#dbeafe", color: "#1e40af" },
  purple: { background: "#ede9fe", color: "#6d28d9" },
};

export default function Badge({ label, variant = "cream" }: BadgeProps) {
  const style = variants[variant] ?? variants.cream;
  return (
    <span className="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full" style={style}>
      {label}
    </span>
  );
}
