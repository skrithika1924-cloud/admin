import adminHero from '../../assets/oxro-admin-hero.jpg';

export default function AdminShowcasePanel() {
  return (
    <div className="relative w-full h-full rounded-[28px] overflow-hidden shadow-[0_28px_70px_-20px_rgba(3,14,56,0.55)] bg-[#041236]">
      {/* Bespoke Gallery-Grade 3D Sculpture */}
      <img
        src={adminHero}
        alt="oxro executive command sculpture"
        className="w-full h-full object-cover object-center scale-[1.01] transition-transform duration-700"
      />

      {/* Subtle top vignette for crisp pill contrast */}
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#020A24]/45 to-transparent pointer-events-none" />

      {/* Clean bottom scrim leaving the sculpture completely unobstructed */}
      <div className="absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#020A24]/[0.92] via-[#041545]/45 to-transparent pointer-events-none" />

      {/* Top-Left Minimal Frosted Pill */}
      <div className="absolute top-7 left-7">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.1] backdrop-blur-md border border-white/20 text-white text-xs font-semibold tracking-wide shadow-sm">
          <span className="w-2 h-2 rounded-full bg-[#FF7A00] shadow-[0_0_8px_#FF7A00]" />
          Admin Console
        </div>
      </div>

      {/* Bottom Alternative Copy */}
      <div className="absolute inset-x-0 bottom-0 p-8 xl:p-11 text-white">
        <div className="max-w-lg space-y-2.5">
          <h2 className="text-3xl xl:text-[38px] font-semibold tracking-[-0.03em] leading-[1.14] drop-shadow-sm">
            Manage every kitchen,
            <br />
            rider &amp; order.
          </h2>
          <p className="text-sm xl:text-[15px] text-white/75 leading-relaxed max-w-md">
            From live deliveries to payouts and promotions — run oxro effortlessly from one place.
          </p>
        </div>
      </div>
    </div>
  );
}
