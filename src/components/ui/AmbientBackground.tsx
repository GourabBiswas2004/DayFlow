export function AmbientBackground() {
  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Top-left subtle violet glow */}
      <div
        className="ambient-orb-1 absolute -top-32 -left-24 w-[420px] h-[420px] sm:w-[580px] sm:h-[580px] rounded-full blur-3xl opacity-70"
        style={{
          background:
            'radial-gradient(circle, rgba(139, 124, 255, 0.12) 0%, rgba(139, 124, 255, 0.03) 48%, transparent 72%)',
        }}
      />

      {/* Bottom-right subtle sky/lavender glow */}
      <div
        className="ambient-orb-2 absolute -bottom-40 -right-24 w-[400px] h-[400px] sm:w-[540px] sm:h-[540px] rounded-full blur-3xl opacity-60"
        style={{
          background:
            'radial-gradient(circle, rgba(99, 102, 241, 0.10) 0%, rgba(56, 189, 248, 0.03) 50%, transparent 72%)',
        }}
      />
    </div>
  );
}
