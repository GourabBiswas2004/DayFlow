export function AmbientBackground() {
  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#090B10]"
      aria-hidden="true"
    >
      {/* Top-center subtle zenith light beam */}
      <div
        className="absolute -top-48 left-1/2 -translate-x-1/2 w-[760px] h-[420px] rounded-full blur-[130px] opacity-60"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(189, 214, 255, 0.16) 0%, rgba(120, 160, 235, 0.05) 55%, transparent 78%)',
        }}
      />

      {/* Top-left drifting cool ice-blue aura */}
      <div
        className="ambient-orb-1 absolute -top-32 -left-24 w-[500px] h-[500px] sm:w-[680px] sm:h-[680px] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(166, 200, 255, 0.14) 0%, rgba(90, 130, 210, 0.04) 50%, transparent 74%)',
        }}
      />

      {/* Bottom-right drifting steel-indigo aura */}
      <div
        className="ambient-orb-2 absolute -bottom-36 -right-24 w-[480px] h-[480px] sm:w-[640px] sm:h-[640px] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(130, 170, 245, 0.12) 0%, rgba(189, 214, 255, 0.03) 50%, transparent 74%)',
        }}
      />

      {/* Fine architectural dot matrix */}
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255, 255, 255, 0.22) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />
    </div>
  );
}
