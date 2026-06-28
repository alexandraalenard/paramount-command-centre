// Renders an inline SVG from a path string (stroke style, currentColor).
interface IconProps {
  path: string;
  size?: number;
  className?: string;
  strokeWidth?: number;
}

export default function Icon({ path, size = 18, className, strokeWidth = 2 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      dangerouslySetInnerHTML={{ __html: path }}
    />
  );
}
