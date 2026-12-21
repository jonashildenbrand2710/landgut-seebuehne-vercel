"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CookieSettingsButton } from "@/components/CookieSettingsButton";
import styles from "./FunnelFooter.module.css";

export function FunnelFooter({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname !== "/hochzeitslocation" && pathname !== "/danke-mappe") return children;
  return (
    <footer className={styles.footer}>
      <span>Landgut Seebühne · Vestenbergsgreuth, Mittelfranken</span>
      <nav aria-label="Rechtliches und Cookie-Einstellungen">
        <Link href="/impressum">Impressum</Link>
        <Link href="/datenschutz">Datenschutz</Link>
        <CookieSettingsButton />
      </nav>
    </footer>
  );
}
