import { renderOgImage } from '@/utils/og';

export const alt = 'Aaron Nartey, software and mechatronics engineer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/* Site-wide share card. Any page without its own opengraph-image uses this. */
export default async function Image() {
  return renderOgImage({
    title: 'I build software and the machines that run it',
    highlight: 'machines',
    sheetTop: ['Portfolio', 'Tema, Ghana'],
    note: 'yes, with motors',
    meta: 'Software and mechatronics engineer',
  });
}
