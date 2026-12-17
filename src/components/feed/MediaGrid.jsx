export default function MediaGrid({ media = [] }) {
  if (!media.length) return null;
  const layout = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-2', 4: 'grid-cols-2' }[media.length];
  return (
    <div className={`grid ${layout} gap-1 rounded-xl overflow-hidden`}>
      {media.map((m, i) => (
        <div key={m.url} className={`bg-elevated overflow-hidden ${media.length === 1 ? 'max-h-[420px]' : 'aspect-square'} ${media.length === 3 && i === 0 ? 'row-span-2 !aspect-auto' : ''}`}>
          {m.resourceType === 'video'
            ? <video src={m.url} controls preload="metadata" className="w-full h-full object-cover" />
            : <img src={m.url} alt="" loading="lazy" className="w-full h-full object-cover" />}
        </div>
      ))}
    </div>
  );
}
