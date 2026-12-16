"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Check,
  Gift,
  Loader2,
  Lock,
  Sparkles,
  Truck,
  X,
} from "lucide-react";
import {
  BUNDLE_TIERS,
  BundleTier,
  CURRENCIES,
  CurrencyCode,
  ORDER_BUMP,
  PRODUCT_CONFIG,
  formatMoney,
  getBundlePricing,
  getBundleSavingsPercent,
  getOrderBumpPrice,
  getStandardShippingFee,
} from "@/config/product";
import {
  getDeliveryStatus,
  getPriorityDeliveryWindow,
  getStandardDeliveryWindow,
} from "@/lib/delivery";
import { CottageVisual } from "./CottageVisual";
import { TrustBadges } from "./TrustBadges";
import { cn } from "@/lib/utils";
import { trackInitiateCheckout } from "@/lib/analytics";

interface CheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  selectedBundleId: BundleTier["id"];
  onSelectBundle: (id: BundleTier["id"]) => void;
  includeOrderBump: boolean;
  onToggleOrderBump: (next: boolean) => void;
}

export function CheckoutDrawer({
  open,
  onClose,
  currency,
  onCurrencyChange,
  selectedBundleId,
  onSelectBundle,
  includeOrderBump,
  onToggleOrderBump,
}: CheckoutDrawerProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [thumbFailed, setThumbFailed] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const activeBundle =
    BUNDLE_TIERS.find((b) => b.id === selectedBundleId) ?? BUNDLE_TIERS[1];
  const bundlePricing = getBundlePricing(activeBundle, currency);
  const bumpPricing = getOrderBumpPrice(currency);
  const currencyMeta = CURRENCIES[currency];

  const deliveryStatus = getDeliveryStatus();
  const standardWindow = getStandardDeliveryWindow();
  const priorityWindow = getPriorityDeliveryWindow();

  const shippingFee = getStandardShippingFee(activeBundle, currency);
  const subtotal =
    bundlePricing.price + (includeOrderBump ? bumpPricing.price : 0);
  const total = subtotal + shippingFee;
  const totalSaved =
    bundlePricing.compareAt -
    bundlePricing.price +
    (includeOrderBump ? bumpPricing.compareAt - bumpPricing.price : 0);

  const handleCheckout = async () => {
    setSubmitting(true);
    setErrorMsg(null);
    trackInitiateCheckout({
      value: total,
      currency,
      bundleId: selectedBundleId,
      itemCount: activeBundle.quantity + (includeOrderBump ? 1 : 0),
    });
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bundleId: selectedBundleId,
          currency,
          includeOrderBump,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.checkoutUrl) {
        throw new Error(data.error || "Unable to initiate checkout session.");
      }

      if (data.demoMode) {
        onClose();
        router.push(data.checkoutUrl);
      } else {
        window.location.href = data.checkoutUrl;
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Checkout failed. Please try again."
      );
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="CozyGlow Bag"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-cream-50 h-full shadow-2xl flex flex-col justify-between overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-4 sm:p-5 bg-pine-950 text-cream-50 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-amberGlow-300 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="font-serif text-lg font-bold leading-none">
                Your Holiday Bag
              </h2>
              <p className="text-[11px] text-amberGlow-300 mt-1 font-medium">
                {deliveryStatus.mode === "standard" && (
                  <>
                    Tracked delivery — arrives {standardWindow.label} (
                    {currencyMeta.deliveryEta})
                  </>
                )}
                {deliveryStatus.mode === "priority-only" && (
                  <>Priority dispatch — arrives {priorityWindow.label}</>
                )}
                {deliveryStatus.mode === "after-christmas" && (
                  <>Tracked delivery — arrives after Christmas</>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout drawer"
            className="p-2 rounded-full hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* Shipping Progress Bar */}
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
              <Truck className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
              {activeBundle.freeShipping ? (
                <span>
                  Unlocked! FREE Tracked Holiday Shipping Included
                </span>
              ) : (
                <span>
                  Upgrade to 2x or 3x Bundle to unlock FREE Tracked Holiday Shipping
                </span>
              )}
            </div>
            <div className="w-full h-2 rounded-full bg-emerald-200 overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  activeBundle.freeShipping
                    ? "w-full bg-emerald-600"
                    : "w-2/3 bg-amber-500"
                )}
              />
            </div>
          </div>

          {/* Currency Switch Inside Drawer */}
          <div className="flex items-center justify-between text-xs font-semibold text-pine-800">
            <span>Currency:</span>
            <div
              role="group"
              aria-label="Checkout currency"
              className="inline-flex rounded-full bg-cream-200 p-0.5 border border-pine-900/10"
            >
              {(["gbp", "usd"] as CurrencyCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  aria-pressed={currency === code}
                  aria-label={`Use ${CURRENCIES[code].label}`}
                  onClick={() => onCurrencyChange(code)}
                  className={cn(
                    "px-2.5 py-1 rounded-full text-xs font-bold transition-all",
                    currency === code
                      ? "bg-pine-900 text-white"
                      : "text-pine-800"
                  )}
                >
                  <span aria-hidden="true">{CURRENCIES[code].flag} </span>
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Selected Item Card */}
          <div className="rounded-2xl bg-white border border-pine-900/15 p-4 space-y-3 shadow-sm">
            <div className="flex items-start gap-3.5">
              <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-pine-900/10 bg-pine-950">
                <CottageVisual scene="chimney" mistActive glowActive decorative />
                {!thumbFailed && (
                  <Image
                    src="/images/products/01-chimney-mist-hero.jpg"
                    alt={activeBundle.name}
                    fill
                    sizes="80px"
                    onError={() => setThumbFailed(true)}
                    className="z-10 object-cover"
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm text-pine-950 leading-snug">
                  {activeBundle.name}
                </p>
                <p className="text-xs text-pine-700 mt-0.5">
                  Qty: {activeBundle.quantity} Cordless Cottage Diffuser
                  {activeBundle.quantity > 1 ? "s" : ""}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-sm font-extrabold text-pine-950">
                    {formatMoney(bundlePricing.price, currency)}
                  </span>
                  <span className="text-xs text-pine-700/70 line-through">
                    {formatMoney(bundlePricing.compareAt, currency)}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Tier Switcher inside Drawer */}
            <div className="pt-2 border-t border-pine-900/10">
              <p
                id="drawer-bundle-label"
                className="block text-[11px] font-bold uppercase tracking-wider text-pine-700 mb-1.5"
              >
                Switch Bundle Savings:
              </p>
              <div
                role="group"
                aria-labelledby="drawer-bundle-label"
                className="grid grid-cols-3 gap-1.5"
              >
                {BUNDLE_TIERS.map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    aria-pressed={tier.id === selectedBundleId}
                    onClick={() => onSelectBundle(tier.id)}
                    className={cn(
                      "rounded-xl py-2 px-1.5 text-[11px] font-bold border text-center transition-all",
                      tier.id === selectedBundleId
                        ? "bg-pine-900 text-amberGlow-300 border-pine-900"
                        : "bg-cream-50 text-pine-900 border-pine-900/15 hover:border-pine-900/35"
                    )}
                  >
                    {tier.quantity}x ({getBundleSavingsPercent(tier, currency)}% Off)
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* In-Drawer Order Bump */}
          <div
            onClick={() => onToggleOrderBump(!includeOrderBump)}
            role="checkbox"
            aria-checked={includeOrderBump}
            aria-label={`Add ${ORDER_BUMP.title}`}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                onToggleOrderBump(!includeOrderBump);
              }
            }}
            className={cn(
              "cursor-pointer rounded-2xl border-2 border-dashed p-3.5 transition-all",
              includeOrderBump
                ? "border-crimson-600 bg-amber-50"
                : "border-amber-500/50 bg-white hover:bg-amber-50/40"
            )}
          >
            <div className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className={cn(
                  "mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0",
                  includeOrderBump
                    ? "bg-crimson-700 border-crimson-700 text-white"
                    : "border-pine-900/40 bg-white"
                )}
              >
                {includeOrderBump && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </span>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-crimson-700 uppercase">
                    <Gift className="w-3 h-3" aria-hidden="true" />
                    Protection Add-On
                  </span>
                  <span className="text-xs font-extrabold text-crimson-700">
                    +{formatMoney(bumpPricing.price, currency)}
                  </span>
                </div>
                <p className="text-xs font-bold text-pine-950 mt-0.5">
                  {ORDER_BUMP.title}
                </p>
              </div>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-semibold text-crimson-700"
            >
              {errorMsg}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="p-4 sm:p-5 bg-white border-t border-pine-900/15 space-y-3">
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-pine-800">
              <span>Subtotal</span>
              <span className="font-semibold">
                {formatMoney(subtotal, currency)}
              </span>
            </div>
            <div className="flex justify-between text-pine-800">
              <span>Tracked Holiday Delivery</span>
              <span className="font-semibold text-emerald-700">
                {shippingFee === 0 ? "FREE" : formatMoney(shippingFee, currency)}
              </span>
            </div>
            <div className="flex justify-between text-emerald-700 text-xs font-bold">
              <span>Seasonal Bundle Savings</span>
              <span>-{formatMoney(totalSaved, currency)}</span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-pine-950 pt-2 border-t border-pine-900/10">
              <span>Total</span>
              <span>{formatMoney(total, currency)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleCheckout}
            className="w-full rounded-2xl bg-crimson-700 hover:bg-crimson-600 disabled:opacity-70 text-white font-bold py-4 px-5 text-sm sm:text-base shadow-lg transition-all flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Preparing Secure Checkout...</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 text-amberGlow-300" aria-hidden="true" />
                <span>
                  Proceed to Secure Checkout — {formatMoney(total, currency)}
                </span>
              </>
            )}
          </button>

          <TrustBadges
            variant="checkout"
            freeShippingUnlocked={shippingFee === 0}
            deliveryEta={currencyMeta.deliveryEta}
            guaranteeDays={PRODUCT_CONFIG.guaranteeDays}
          />
        </div>
      </div>
    </div>
  );
}
