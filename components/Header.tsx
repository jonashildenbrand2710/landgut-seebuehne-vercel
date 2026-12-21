"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";

export type HeaderVariant = "glass" | "glass-refined" | "floating" | "scroll-morph";

export function Header({
  variant = "glass",
  static: isStatic = false
}: {
  variant?: HeaderVariant;
  static?: boolean;
}) {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const isScrolledRef = useRef(false);
  const scrollFrameRef = useRef<number | null>(null);
  const isDornrose = pathname === "/hochzeitsmappe/online";
  const isEditorial = ["/", "/location", "/trauung", "/getting-ready", "/uber-uns"].includes(pathname) || pathname.startsWith("/hochzeitsratgeber");

  useEffect(() => {
    if (isStatic) return;

    const updateHeaderState = () => {
      scrollFrameRef.current = null;
      const nextIsScrolled = window.scrollY > 18;

      if (nextIsScrolled === isScrolledRef.current) return;

      isScrolledRef.current = nextIsScrolled;
      setIsScrolled(nextIsScrolled);
    };
    const scheduleHeaderUpdate = () => {
      if (scrollFrameRef.current !== null) return;
      scrollFrameRef.current = window.requestAnimationFrame(updateHeaderState);
    };

    updateHeaderState();
    window.addEventListener("scroll", scheduleHeaderUpdate, { passive: true });

    return () => {
      window.removeEventListener("scroll", scheduleHeaderUpdate);
      if (scrollFrameRef.current !== null) {
        window.cancelAnimationFrame(scrollFrameRef.current);
      }
    };
  }, [isStatic]);

  const headerClassName = [
    "site-header",
    `site-header--${variant}`,
    isStatic ? "site-header--static" : "",
    isScrolled ? "is-scrolled" : "",
    variant === "floating" ? "site-header--floating-layout" : "",
    isDornrose ? "site-header--dornrose" : "",
    isEditorial ? "site-header--editorial" : ""
  ]
    .filter(Boolean)
    .join(" ");

  const brandClassName = ["brand", `brand--${variant}`].join(" ");

  return (
    <header className={headerClassName}>
      <Link className={brandClassName} href={pathname === "/hochzeitslocation" ? "#inhalt" : "/"} aria-label="Landgut Seebühne">
        <BrandLogo className={`brand-logo brand-logo-header brand-logo-header--${variant}`} decorative priority />
      </Link>
      {isEditorial ? <nav className="editorial-nav" aria-label="Hauptnavigation">
        <Link href="/location">Das Landgut</Link>
        <Link href="/hochzeitsratgeber">Journal</Link>
        <Link className="editorial-nav-cta" href="/termin-buchen">Besichtigung</Link>
      </nav> : null}
    </header>
  );
}
