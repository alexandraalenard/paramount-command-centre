// A shimmering placeholder block shown while data loads.
export default function Skeleton({ height = 80 }: { height?: number }) {
  return <div className="skeleton" style={{ height }} />;
}
