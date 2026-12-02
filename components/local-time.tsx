'use client';

import { useEffect, useState } from 'react';

/* Live local time. Renders nothing on the server and the first client pass,
   so the HTML never disagrees with the browser (no hydration warning, no
   flash of the build-time clock). Ticks once a minute, aligned to the minute. */
export function LocalTime({
  timeZone = 'Africa/Accra',
  label = 'GMT',
}: {
  timeZone?: string;
  label?: string;
}) {
  const [time, setTime] = useState('');

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone,
    });
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      setTime(fmt.format(new Date()));
      timer = setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    };
    tick();
    return () => clearTimeout(timer);
  }, [timeZone]);

  return (
    <time className="intro-clock" data-ready={time ? '' : undefined} dateTime={time}>
      {time ? `${time} ${label}` : ' '}
    </time>
  );
}
