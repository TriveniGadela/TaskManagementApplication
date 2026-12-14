/**
 * Badge.tsx
 *
 * LEARNING NOTE – Props & Reusability:
 * This component accepts a `className` prop so the caller controls the colour.
 * The component itself only handles structure and spacing.
 * This is the "Open/Closed" principle: open for extension, closed for modification.
 */

interface BadgeProps {
  label: string;
  className: string;
}

export default function Badge({ label, className }: BadgeProps) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${className}`}>
      {label}
    </span>
  );
}
