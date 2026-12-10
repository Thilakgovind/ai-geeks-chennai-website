export default function Loading() {
  return (
    <div
      className="flex min-h-[20vh] items-center justify-center bg-transparent"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Loading content</span>
    </div>
  );
}
