"use client";

import Link from "next/link";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Fragment, useRef, useState } from "react";
import { AppIcon } from "./app-icon";

export type DockItem = {
  href: string;
  label: string;
  tile: string | null;
  external?: boolean;
};

const BASE = 40;
const MAX = 64;
const REACH = 130;

/* Like the macOS dock: icons near the pointer grow and push their
   neighbours apart, on a spring so it settles rather than snaps. */
function DockIcon({
  item,
  mouseX,
  still,
}: {
  item: DockItem;
  mouseX: MotionValue<number>;
  still: boolean;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [hop, setHop] = useState(0);

  const distance = useTransform(mouseX, (x) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r || x === Infinity) return REACH;
    return x - (r.left + r.width / 2);
  });
  const target = useTransform(distance, [-REACH, 0, REACH], [BASE, MAX, BASE]);
  const size = useSpring(target, { mass: 0.1, stiffness: 170, damping: 14 });

  const inner = (
    <>
      <motion.span
        className="dock-tile"
        animate={hop ? { y: [0, -16, 0, -6, 0] } : undefined}
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
        <AppIcon name={item.label} tile={item.tile} />
      </motion.span>
      <span className="dock-tip">{item.label}</span>
    </>
  );

  const style = still ? undefined : { width: size, height: size };
  const common = {
    ref,
    className: "dock-item",
    "aria-label": item.label,
    onClick: () => setHop((h) => h + 1),
  };

  return (
    <motion.div style={style} className="dock-slot">
      {item.external ? (
        <a {...common} href={item.href} target="_blank" rel="noopener noreferrer">
          {inner}
        </a>
      ) : (
        <Link {...common} href={item.href} transitionTypes={["nav-forward"]}>
          {inner}
        </Link>
      )}
    </motion.div>
  );
}

/* Groups are split by a thin divider: projects | socials | writing. */
export function Dock({
  groups,
  apps,
  links,
}: {
  groups?: DockItem[][];
  /** Older two-group form, still accepted. */
  apps?: DockItem[];
  links?: DockItem[];
}) {
  const sets = (groups ?? [apps ?? [], links ?? []]).filter(
    (g): g is DockItem[] => Array.isArray(g) && g.length > 0,
  );
  const mouseX = useMotionValue(Infinity);
  const reduce = useReducedMotion();
  const still = Boolean(reduce);

  return (
    <motion.nav
      className="dock"
      aria-label="Projects and links"
      onPointerMove={(e) => {
        if (!still && e.pointerType === "mouse") mouseX.set(e.clientX);
      }}
      onPointerLeave={() => mouseX.set(Infinity)}
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 160, damping: 20, delay: 0.35 }}
    >
      {sets.map((group, gi) => (
          <Fragment key={gi}>
            {gi > 0 && <span className="dock-sep" aria-hidden="true" />}
            {group.map((item) => (
              <DockIcon key={item.href} item={item} mouseX={mouseX} still={still} />
            ))}
          </Fragment>
        ))}
    </motion.nav>
  );
}
