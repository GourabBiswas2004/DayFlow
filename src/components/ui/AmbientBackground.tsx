export function AmbientBackground() {
  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#111214]"
      aria-hidden="true"
    >
      {/* Top-left subtle electric lime / emerald aura */}
      <div
        className="ambient-orb-1 absolute -top-36 -left-24 w-[500px] h-[500px] sm:w-[680px] sm:h-[680px] rounded-full blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(216, 255, 98, 0.11) 0%, rgba(59, 91, 255, 0.06) 45%, transparent 72%)',
        }}
      />

      {/* Mid-right cobalt & periwinkle aura */}
      <div
        className="ambient-orb-2 absolute top-1/3 -right-32 w-[460px] h-[460px] sm:w-[640px] sm:h-[640px] rounded-full blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(59, 91, 255, 0.14) 0%, rgba(214, 222, 255, 0.06) 48%, transparent 74%)',
        }}
      />

      {/* Bottom-left soft lavender aura */}
      <div
        className="ambient-orb-3 absolute -bottom-40 left-1/4 w-[440px] h-[440px] sm:w-[600px] sm:h-[600px] rounded-full blur-[105px]"
        style={{
          background:
            'radial-gradient(circle, rgba(214, 222, 255, 0.09) 0%, rgba(216, 255, 98, 0.05) 50%, transparent 74%)',
        }}
      />

      {/* Subtle architectural dot grid */}
      <div
        className="absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255, 255, 255, 0.2) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
    </div>
  );
}
