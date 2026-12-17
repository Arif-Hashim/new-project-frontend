const Line = ({ w = 'w-full', h = 'h-3' }) => <div className={`skeleton ${h} ${w}`} />;

export function PostSkeleton() {
  return (
    <div className="card p-4 space-y-4" aria-hidden="true">
      <div className="flex items-center gap-3">
        <div className="skeleton h-10 w-10 rounded-full" />
        <div className="flex-1 space-y-2"><Line w="w-1/3" /><Line w="w-1/4" h="h-2.5" /></div>
      </div>
      <div className="space-y-2"><Line /><Line /><Line w="w-2/3" /></div>
      <div className="skeleton h-48 w-full rounded-xl" />
      <div className="flex gap-3"><Line w="w-20" h="h-8" /><Line w="w-20" h="h-8" /><Line w="w-20" h="h-8" /></div>
    </div>
  );
}

export function ServiceSkeleton() {
  return (
    <div className="card overflow-hidden" aria-hidden="true">
      <div className="skeleton aspect-video w-full rounded-none" />
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-2"><div className="skeleton h-6 w-6 rounded-full" /><Line w="w-1/2" /></div>
        <Line /><Line w="w-3/4" />
        <div className="flex justify-between"><Line w="w-16" /><Line w="w-24" h="h-8" /></div>
      </div>
    </div>
  );
}

export function JobSkeleton() {
  return (
    <div className="card p-4 space-y-3" aria-hidden="true">
      <Line w="w-2/3" h="h-4" />
      <div className="flex gap-2"><Line w="w-16" h="h-5" /><Line w="w-24" h="h-5" /></div>
      <Line /><Line w="w-4/5" />
      <div className="flex justify-between"><Line w="w-20" /><Line w="w-24" h="h-8" /></div>
    </div>
  );
}

export function UserCardSkeleton() {
  return (
    <div className="card p-4 space-y-3" aria-hidden="true">
      <div className="flex gap-3"><div className="skeleton h-14 w-14 rounded-full" /><div className="flex-1 space-y-2"><Line w="w-2/3" /><Line w="w-1/2" h="h-2.5" /></div></div>
      <Line /><div className="flex gap-2"><Line w="w-1/2" h="h-9" /><Line w="w-1/2" h="h-9" /></div>
    </div>
  );
}

export function RowSkeleton({ rows = 5 }) {
  return (
    <div aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-3">
          <div className="skeleton h-12 w-12 rounded-full" />
          <div className="flex-1 space-y-2"><Line w="w-1/2" /><Line w="w-3/4" h="h-2.5" /></div>
        </div>
      ))}
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="card overflow-hidden" aria-hidden="true">
      <div className="skeleton h-36 md:h-48 rounded-none" />
      <div className="p-5 space-y-3">
        <div className="skeleton h-24 w-24 rounded-full -mt-16 border-4 border-surface" />
        <Line w="w-1/3" h="h-5" /><Line w="w-1/2" /><Line w="w-2/3" />
      </div>
    </div>
  );
}
