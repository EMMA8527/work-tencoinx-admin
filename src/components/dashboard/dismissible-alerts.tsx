"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock3, ShieldCheck, X } from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "./home-dashboard.module.css";

export function DismissibleAlerts({
  pendingKyc,
  pendingReview,
  pendingFiat,
}: {
  pendingKyc: number;
  pendingReview: number;
  pendingFiat: number;
}) {
  const [hidden, setHidden] = useState({ kyc: false, fiat: false });

  if (hidden.kyc && hidden.fiat) return null;

  return (
    <div className={styles.alertGrid}>
      {!hidden.kyc ? (
        <div className={cn(styles.alert, styles.alertGreen)}>
          <Link href="/admin/customers?kycStatus=PENDING" className="contents">
            <span className={styles.alertIcon} style={{ background: "#059669" }}>
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div className={styles.alertBody}>
              <p className={styles.alertTitle}>KYC pending</p>
              <p className={cn(styles.alertDesc, styles.alertDescGreen)}>
                {pendingKyc.toLocaleString()} customers have pending KYC. {pendingReview.toLocaleString()} profiles are
                under review.
              </p>
            </div>
            <span className={styles.alertBtn} style={{ background: "#059669" }}>
              View customers
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
          <button
            type="button"
            className={styles.alertClose}
            aria-label="Dismiss KYC alert"
            onClick={() => setHidden((h) => ({ ...h, kyc: true }))}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}

      {!hidden.fiat ? (
        <div className={cn(styles.alert, styles.alertRed)}>
          <Link href="/admin/transactions?type=fiat&status=pending" className="contents">
            <span className={styles.alertIcon} style={{ background: "#E11D48" }}>
              <Clock3 className="h-5 w-5" />
            </span>
            <div className={styles.alertBody}>
              <p className={styles.alertTitle}>Fiat transactions in flight</p>
              <p className={cn(styles.alertDesc, styles.alertDescRed)}>
                {pendingFiat.toLocaleString()} fiat transactions are pending or processing.
              </p>
            </div>
            <span className={styles.alertBtn} style={{ background: "#E11D48" }}>
              View pending
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
          <button
            type="button"
            className={styles.alertClose}
            aria-label="Dismiss pending transactions alert"
            onClick={() => setHidden((h) => ({ ...h, fiat: true }))}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
