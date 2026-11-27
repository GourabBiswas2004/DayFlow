export function AmbientBackground() {
  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#0D0F14]"
      aria-hidden="true"
    >
      {/* Subtle animated aurora mesh orbs */}
      <div
        className="ambient-orb-1 absolute -top-36 -left-24 w-[520px] h-[520px] sm:w-[700px] sm:h-[700px] rounded-full blur-[90px]"
        style={{
          background:
            'radial-gradient(circle, rgba(139, 124, 255, 0.26) 0%, rgba(99, 102, 241, 0.12) 45%, transparent 72%)',
        }}
      />

      <div
        className="ambient-orb-2 absolute top-1/3 -right-32 w-[480px] h-[480px] sm:w-[660px] sm:h-[660px] rounded-full blur-[100px]"
        style={{
          background:
            'radial-gradient(circle, rgba(56, 189, 248, 0.18) 0%, rgba(139, 124, 255, 0.08) 48%, transparent 74%)',
        }}
      />

      <div
        className="ambient-orb-3 absolute -bottom-40 left-1/4 w-[460px] h-[460px] sm:w-[620px] sm:h-[620px] rounded-full blur-[95px]"
        style={{
          background:
            'radial-gradient(circle, rgba(168, 85, 247, 0.16) 0%, rgba(34, 197, 94, 0.06) 50%, transparent 74%)',
        }}
      />

      {/* Subtle architectural dot grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255, 255, 255, 0.22) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Soft vignette for crisp card contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, transparent 35%, rgba(10, 11, 15, 0.58) 100%)',
        }}
      />
    </div>
  );
}
