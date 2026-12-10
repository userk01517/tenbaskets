interface BadgeProps {
  label: string;
  variant?: "rose" | "gold" | "red" | "cream" | "stone" | "blue" | "purple" | "green" | "amber" | "sage" | "olive" | "beige";
}

const variants: Record<string, { background: string; color: string }> = {
  rose:   { background: "#4B122A", color: "#F1C0CC" },
  gold:   { background: "#761634", color: "#FFF6F8" },
  green:  { background: "#4B122A", color: "#F1C0CC" },   // alias
  sage:   { background: "#4B122A", color: "#EAD9DF" },   // alias
  olive:  { background: "#3A1120", color: "#FFF6F8" },   // alias
  beige:  { background: "#3A1120", color: "#C59BA8" },   // alias
  stone:  { background: "#3A1120", color: "#C59BA8" },   // alias
  amber:  { background: "#761634", color: "#FFF6F8" },   // alias
  cream:  { background: "#2D0C19", color: "#C59BA8" },
  red:    { background: "#fde8e8", color: "#9b2c2c" },
  blue:   { background: "#F8E1E7", color: "#761634" },
  purple: { background: "#4B122A", color: "#F1C0CC" },
};

export default function Badge({ label, variant = "cream" }: BadgeProps) {
  const style = variants[variant] ?? variants.cream;
  return (
    <span className="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full" style={style}>
      {label}
    </span>
  );
}
