/**
 * What a portal page shows for the moment before its contents arrive: the
 * shape of a title, a line and a short list, still, so nothing flashes or jumps.
 */
export function PagePending() {
  return (
    <div role="status">
      <span className="sr-only">Loading</span>
      <div className="h-[3.25rem] w-2/3 max-w-[26rem] rounded-2xl bg-white/45 lg:h-[4.25rem]" />
      <div className="mt-6 h-6 w-full max-w-[34rem] rounded-xl bg-white/35" />
      <div className="mt-14 border-b border-abyss/10">
        {["w-1/2", "w-2/3", "w-5/12"].map((width) => (
          <div key={width} className="border-t border-abyss/10 py-6">
            <div className={`h-5 max-w-[24rem] rounded-xl bg-white/60 ${width}`} />
          </div>
        ))}
      </div>
    </div>
  );
}
