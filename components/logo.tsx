import Link from 'next/link';
import { LOGO } from '@/utils/utils';

const Logo = () => {
  return (
    <Link className="logo" href="/">
      {LOGO.split(/\s+/).map((line) => (
        <span key={line}>{line}</span>
      ))}
    </Link>
  );
};

export default Logo;