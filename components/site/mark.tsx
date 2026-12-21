/* The logo: a heavy geometric A with a triangular counter. */
export const MARK_PATH = "M0 96 34 4h32l34 92H63L50 80 37 96ZM50 36l11 32H39Z";

export function Mark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path fill="currentColor" fillRule="evenodd" d={MARK_PATH} />
    </svg>
  );
}
