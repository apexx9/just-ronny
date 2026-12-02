import { Suspense } from "react";
import Logo from "./logo";
import SiteNav from "./site-nav";

const Header = () => {
  return (
    <header className="site-header text-white">
      <Logo />
      <Suspense fallback={<div className="site-nav-shell" />}>
        <SiteNav />
      </Suspense>
    </header>
  );
};

export default Header;