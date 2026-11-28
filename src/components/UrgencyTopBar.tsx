"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Sparkles, Truck, PackageSearch } from "lucide-react";
import { CURRENCIES, CurrencyCode } from "@/config/product";
import {
  formatCountdown,
  getDeliveryStatus,
  getStandardDeliveryWindow,
  getPriorityDeliveryWindow,
} from "@/lib/delivery";

interface UrgencyTopBarProps {
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export function UrgencyTopBar({
  currency,
  onCurrencyChange,
  cartCount,
  onOpenCart,
}: UrgencyTopBarProps) {
  // Tick once a second so the cut-off countdown stays live. The
  // countdown is to a real calendar date (Mon 7 Dec 2026 23:59 GMT
  // for standard delivery, then Wed 9 Dec 2026 23:59 GMT for
  // Priority) — it never resets, unlike the old daily timer.
  // The cut-off label is rendered from getDeliveryStatus(), never
  // hardcoded, so the ribbon can never drift from the real dates
  // in src/lib/delivery.ts again.
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const status = getDeliveryStatus(now);
  const standardWindow = getStandardDeliveryWindow(now);
  const priorityWindow = getPriorityDeliveryWindow(now);
  const countdownMs = status.activeCutoff
    ? status.activeCutoff.getTime() - now.getTime()
    : 0;

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Delivery cut-off ribbon — honest dates, no fake scarcity */}
      <div className="bg-crimson-700 text-cream-50 px-3 py-1.5 text-center border-b border-amber-300/30">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-xs sm:text-sm font-medium">
          <span className="inline-flex items-center gap-1.5 font-semibold text-amber-200">
            <Truck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {status.mode === "standard" && (
              <>Order by {status.activeCutoffLabel} for Christmas delivery</>
            )}
            {status.mode === "priority-only" && (
              <>Standard delivery can no longer arrive before Christmas</>
            )}
            {status.mode === "after-christmas" && (
              <>Orders now arrive after Christmas</>
            )}
          </span>
          {status.activeCutoff && (
            <span className="font-mono tabular-nums font-bold bg-pine-950/65 text-amberGlow-300 px-2 py-0.5 rounded border border-amber-300/40 tracking-tight">
              {formatCountdown(countdownMs)}
            </span>
          )}
          <span className="hidden sm:inline">
            {status.mode === "standard" && (
              <>· Standard delivery arrives {standardWindow.label}</>
            )}
            {status.mode === "priority-only" && (
              <>
                · Priority dispatch arrives {priorityWindow.label} — order by{" "}
                {status.activeCutoffLabel}
              </>
            )}
            {status.mode === "after-christmas" && (
              <>· Standard delivery in 8–12 business days</>
            )}
          </span>
        </div>
      </div>

      {/* Main Navigation Header */}
      <div className="bg-cream-50/95 backdrop-blur-md border-b border-pine-900/10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-pine-900 text-amberGlow-300 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="font-serif text-base sm:text-xl font-bold tracking-tight text-pine-950 block leading-none">
                CozyGlow™
              </span>
              <span className="hidden min-[420px]:block text-[10px] font-semibold uppercase tracking-[0.16em] text-pine-700 truncate">
                Nordic Home Aromatics
              </span>
            </div>
          </Link>

          {/* Anchor Nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-pine-800"
          >
            <a href="#benefits" className="hover:text-crimson-700 transition-colors">
              Why Chimney Mist
            </a>
            <a href="#ambiance" className="hover:text-crimson-700 transition-colors">
              Ambiance Modes
            </a>
            <a href="#compare" className="hover:text-crimson-700 transition-colors">
              Compare
            </a>
            <a href="#reviews" className="hover:text-crimson-700 transition-colors">
              Customer Stories
            </a>
            <a href="#faq" className="hover:text-crimson-700 transition-colors">
              FAQ
            </a>
            <Link
              href="/track"
              className="inline-flex items-center gap-1 text-pine-900 font-semibold hover:text-crimson-700 transition-colors"
            >
              <PackageSearch className="w-4 h-4" aria-hidden="true" />
              Track Order
            </Link>
            <a
              href="mailto:concierge@cozyglowhome.com"
              className="hover:text-crimson-700 transition-colors"
            >
              Contact
            </a>
          </nav>

          {/* Right Controls: Multi-Currency Toggle & Bag */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div
              className="inline-flex items-center rounded-full bg-cream-200/80 p-1 border border-pine-900/10"
              role="group"
              aria-label="Currency selector"
            >
              {(["gbp", "usd"] as CurrencyCode[]).map((code) => {
                const active = currency === code;
                const meta = CURRENCIES[code];
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onCurrencyChange(code)}
                    aria-pressed={active}
                    aria-label={`Switch currency to ${meta.label}`}
                    className={`px-2 sm:px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all ${
                      active
                        ? "bg-pine-900 text-cream-50 shadow-sm"
                        : "text-pine-800 hover:text-pine-950"
                    }`}
                  >
                    <span aria-hidden="true" className="hidden min-[380px]:inline">
                      {meta.flag}{" "}
                    </span>
                    {meta.symbol} {code.toUpperCase()}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onOpenCart}
              className="relative inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-pine-900 hover:bg-pine-800 text-cream-50 px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all shadow-sm"
              aria-label={
                cartCount > 0
                  ? `Open bag (${cartCount} items)`
                  : "Open bag"
              }
            >
              <ShoppingBag className="w-4 h-4 text-amberGlow-300" aria-hidden="true" />
              <span className="hidden sm:inline">Bag</span>
              {cartCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-crimson-600 text-white text-[11px] font-bold">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
