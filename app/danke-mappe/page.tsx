import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Check, ArrowRight, BookOpen } from "lucide-react";
import { GoogleAdsLeadConversion } from "@/components/GoogleAdsLeadConversion";
import { HOCHZEITSMAPPE_ACCESS_COOKIE, verifyHochzeitsmappeAccessToken } from "@/lib/hochzeitsmappe-access";
import { GOOGLE_ADS_LEAD_COOKIE, verifyGoogleAdsLeadReceipt } from "@/lib/google-ads-lead-receipt";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Eure Hochzeitsmappe ist unterwegs",
  robots: { index: false, follow: false, noarchive: true },
  referrer: "no-referrer"
};

export default async function DankeMappePage() {
  const cookieStore = await cookies();
  if (!verifyHochzeitsmappeAccessToken(cookieStore.get(HOCHZEITSMAPPE_ACCESS_COOKIE)?.value)) {
    redirect("/hochzeitsmappe#mappe-form");
  }
  const receipt = verifyGoogleAdsLeadReceipt(cookieStore.get(GOOGLE_ADS_LEAD_COOKIE)?.value);
  return (
    <section className={styles.page}>
      {receipt ? <GoogleAdsLeadConversion transactionId={receipt.transactionId} /> : null}
      <div className={styles.card}>
        <span className={styles.check}><Check size={30} aria-hidden="true" /></span>
        <p className={styles.eyebrow}>Ein Schritt näher an eurem Hochzeitstag</p>
        <h1>Eure Hochzeitsmappe<br /><em>ist unterwegs.</em></h1>
        <p>Wir haben eure Anfrage erhalten und den E-Mail-Versand angestoßen. Schaut in den nächsten Minuten in euer Postfach – gegebenenfalls auch in den Spam-Ordner.</p>
        <div className={styles.next}>
          <h2>Ist euer Wunschtermin noch frei?</h2>
          <p>Lasst uns in einem unverbindlichen 15-minütigen Telefonat euren Wunschtermin prüfen und eure ersten Fragen klären.</p>
          <Link className="button primary" href="/hochzeitslocation#telefontermin">Telefontermin vereinbaren <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
        <Link className={styles.online} href="/hochzeitsmappe/online"><BookOpen size={18} aria-hidden="true" /> Hochzeitsmappe direkt online lesen</Link>
      </div>
    </section>
  );
}
