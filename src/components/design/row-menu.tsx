"use client";

import { useEffect, useRef, useState } from "react";
import { MoreVertical } from "lucide-react";
import styles from "./design.module.css";

/**
 * Row action menu. It is positioned with `fixed` so table scroll containers
 * (overflow-x: auto) do not clip it on the last rows.
 */
export function RowMenu({
  label,
  disabled,
  children,
}: {
  label: string;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ top: number; right: number } | null>(null);

  useEffect(() => {
    if (!position) return;
    const close = (event: Event) => {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || buttonRef.current?.contains(target)) return;
      setPosition(null);
    };
    const dismiss = () => setPosition(null);
    document.addEventListener("mousedown", close);
    window.addEventListener("scroll", dismiss, true);
    window.addEventListener("resize", dismiss);
    return () => {
      document.removeEventListener("mousedown", close);
      window.removeEventListener("scroll", dismiss, true);
      window.removeEventListener("resize", dismiss);
    };
  }, [position]);

  function toggle() {
    if (position) {
      setPosition(null);
      return;
    }
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPosition({ top: rect.bottom + 4, right: window.innerWidth - rect.right });
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={styles.menuBtn}
        aria-label={label}
        aria-expanded={!!position}
        disabled={disabled}
        onClick={toggle}
      >
        <MoreVertical className="h-3.5 w-3.5" />
      </button>
      {position ? (
        <div ref={menuRef} className={styles.menu} style={position} onClick={() => setPosition(null)}>
          {children}
        </div>
      ) : null}
    </>
  );
}
