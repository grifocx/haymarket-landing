import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { isStoreOpen } from '../utils/helpers';

export function StoreHours() {
  // Static prerender ships a neutral placeholder; the real status is computed
  // after mount so the badge is never frozen at build time (and crawlers don't
  // index a build-time open/closed state).
  const [open, setOpen] = useState<boolean | null>(null);

  useEffect(() => {
    const update = () => setOpen(isStoreOpen());
    update();
    const timer = setInterval(update, 60_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-md border-2 border-gray-200">
      <Clock className={`w-5 h-5 ${open === false ? 'text-gray-400' : 'text-[#73BB44]'}`} />
      <span className="font-montserrat font-bold text-sm" suppressHydrationWarning>
        {open === null ? (
          <span className="text-gray-600">Tue-Sat 11-6 &middot; Sun 12-5</span>
        ) : open ? (
          <span className="text-[#4C7A22]">Open Now</span>
        ) : (
          <span className="text-gray-600">Closed</span>
        )}
      </span>
    </div>
  );
}
