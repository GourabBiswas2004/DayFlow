export function AmbientBackground() {
  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#0B0D12]"
      aria-hidden="true"
    >
      {/* Subtle cool metallic sheen top-left */}
      <div
        className="ambient-orb-1 absolute -top-40 -left-24 w-[520px] h-[520px] sm:w-[700px] sm:h-[700px] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(189, 214, 255, 0.12) 0%, rgba(110, 145, 210, 0.04) 48%, transparent 72%)',
        }}
      />

      {/* Soft steel-blue glow bottom-right */}
      <div
        className="ambient-orb-2 absolute -bottom-36 -right-24 w-[480px] h-[480px] sm:w-[660px] sm:h-[660px] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(140, 175, 240, 0.10) 0%, rgba(189, 214, 255, 0.03) 50%, transparent 74%)',
        }}
      />
    </div>
  );
}
