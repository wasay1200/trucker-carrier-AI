"use client";

import Image, { type ImageProps } from "next/image";
import { Mic, Video, Truck, FileCheck, DollarSign } from "lucide-react";

type IMessagePhoneMockupProps = {
  /**
   * Optional screenshot path (for example: /imessage/group-thread-light.png).
   * Put the file inside /public to use it directly.
   */
  backgroundImageSrc?: string;
  deviceImageSrc?: ImageProps["src"];
  className?: string;
  /** Use improved conversation design (cards, quick replies, hierarchy) */
  useImprovedDesign?: boolean;
};

/**
 * React conversion of the provided iOS layering idea:
 * - root "view"
 * - shadow layer
 * - clipped "shapes" layer
 * - optional image content layer with tiny Y offset
 */
export default function IMessagePhoneMockup({
  backgroundImageSrc,
  deviceImageSrc,
  useImprovedDesign = false,
  className = "",
}: IMessagePhoneMockupProps) {
  if (deviceImageSrc && !useImprovedDesign) {
    return (
      <div
        className={`relative mx-auto ${className || "h-[572px] w-[280px] sm:h-[686px] sm:w-[336px]"}`}
        aria-label="iPhone iMessage demo mockup"
      >
        <div className="pointer-events-none absolute -inset-8 -z-10 rounded-[32%] bg-blue-500/12 blur-3xl" />
        <Image
          src={deviceImageSrc}
          alt="iPhone showing iMessage interaction"
          fill
          priority
          sizes="(max-width: 768px) 94vw, 336px"
          className="object-scale-down drop-shadow-[0_28px_52px_rgba(15,23,42,0.45)]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative mx-auto ${className || "h-[572px] w-[280px] sm:h-[686px] sm:w-[336px]"}`}
      aria-label="iPhone iMessage demo mockup"
    >
      <div className="absolute inset-0 rounded-[3rem] bg-black shadow-[0_20px_45px_rgba(0,0,0,0.35)]" />

      <div className={`absolute inset-[6px] overflow-hidden rounded-[2.65rem] border ${useImprovedDesign ? "border-slate-600 bg-black" : "border-slate-700 bg-[#f2f2f7]"}`}>
        {!useImprovedDesign && (
          <div className="absolute left-1/2 top-2 z-30 h-7 w-32 -translate-x-1/2 rounded-full bg-black" />
        )}

        {backgroundImageSrc ? (
          <Image
            src={backgroundImageSrc}
            alt="iMessage group thread screenshot"
            fill
            sizes="(max-width: 640px) 280px, 336px"
            className="absolute inset-0 object-cover"
            style={{ transform: "translateY(0.01px)" }}
          />
        ) : useImprovedDesign ? (
          <ImprovedConversation />
        ) : (
          <FallbackConversation />
        )}
      </div>
    </div>
  );
}

/** Improved design: cards, quick-reply buttons, visual hierarchy, dark mode */
function ImprovedConversation() {
  const loads = [
    { origin: "FORT WORTH", dest: "BATAVIA", price: 3450, carrier: "ABC Trucking", badge: "vetted" },
    { origin: "DALLAS", dest: "CHICAGO", price: 3200, carrier: "XYZ Logistics", badge: "new MC" },
    { origin: "MESQUITE", dest: "CHICAGO", price: 3100, carrier: "Fast Freight", badge: "vetted" },
  ];

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#000000]">
      {/* Dynamic Island */}
      <div className="absolute left-1/2 top-2 z-20 h-7 w-32 -translate-x-1/2 rounded-full bg-black" />

      {/* Header */}
      <div className="flex shrink-0 items-center justify-between px-3 pt-11 pb-2">
        <span className="text-[17px] text-[#0a84ff]">‹</span>
        <div className="flex flex-col items-center">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-700">
            <Truck className="h-4 w-4 text-slate-300" strokeWidth={2} />
          </div>
          <p className="text-[15px] font-semibold text-white">AI Assistant</p>
          <p className="text-[11px] text-slate-400">iMessage · Today 9:41 AM</p>
        </div>
        <Video className="h-5 w-5 text-[#0a84ff]" strokeWidth={2.2} />
      </div>

      {/* Messages - scrollable */}
      <div className="flex-1 space-y-3 overflow-y-auto px-3 pb-24 pt-1">
        {/* User: Find loads */}
        <div className="flex justify-end">
          <div className="max-w-[85%] rounded-[18px] rounded-br-[4px] bg-[#0a84ff] px-3 py-2">
            <p className="text-[14px] font-medium text-white">Find loads Dallas to Chicago reefer</p>
          </div>
        </div>

        {/* AI: Load cards with quick replies */}
        <div className="flex justify-start">
          <div className="max-w-[92%] rounded-[18px] rounded-bl-[4px] bg-[#1c1c1e] px-0 py-2">
            <p className="px-3 pb-2 text-[13px] font-medium text-slate-300">Found 3 reefer loads</p>
            <div className="space-y-1.5 px-2">
              {loads.map((l, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-2 rounded-xl bg-[#2c2c2e] px-3 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-medium text-white">
                      {l.origin} → {l.dest}
                    </p>
                    <p className="text-[11px] text-slate-400">{l.carrier}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-[13px] font-semibold text-emerald-400">${l.price.toLocaleString()}</span>
                    <span className={`rounded px-1.5 py-0.5 text-[10px] ${l.badge === "vetted" ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"}`}>
                      {l.badge}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-2 flex gap-1.5 px-3 pb-1">
              {[1, 2, 3].map((n) => (
                <button key={n} type="button" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0a84ff]/30 text-[13px] font-semibold text-[#0a84ff]">
                  {n}
                </button>
              ))}
              <span className="self-center pl-1 text-[11px] text-slate-500">to book</span>
            </div>
          </div>
        </div>

        {/* User: POD photo */}
        <div className="flex justify-end">
          <div className="flex max-w-[70%] items-center gap-2 rounded-[18px] rounded-br-[4px] bg-[#0a84ff] px-3 py-2">
            <FileCheck className="h-4 w-4 text-white/80" strokeWidth={2} />
            <p className="text-[13px] font-medium text-white">POD photo</p>
          </div>
        </div>

        {/* AI: POD processed - structured card */}
        <div className="flex justify-start">
          <div className="max-w-[92%] rounded-[18px] rounded-bl-[4px] bg-[#1c1c1e] px-3 py-3">
            <div className="flex items-center gap-2 text-emerald-400">
              <FileCheck className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <p className="text-[13px] font-semibold">POD processed</p>
            </div>
            <p className="mt-1 text-[12px] text-slate-300">Load #4521 confirmed delivered</p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-0.5 text-[12px] text-slate-400">
              <span>Invoice: <strong className="text-white">$3,500</strong></span>
              <span>Due: Jan 15</span>
            </div>
          </div>
        </div>

        {/* User: AR report */}
        <div className="flex justify-end">
          <div className="max-w-[55%] rounded-[18px] rounded-br-[4px] bg-[#0a84ff] px-3 py-2">
            <p className="text-[13px] font-medium text-white">AR report</p>
          </div>
        </div>

        {/* AI: AR summary - metrics + action button */}
        <div className="flex justify-start">
          <div className="max-w-[92%] rounded-[18px] rounded-bl-[4px] bg-[#1c1c1e] px-3 py-3">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={2} />
              <p className="text-[13px] font-medium text-slate-200">Accounts receivable</p>
            </div>
            <div className="mt-2 space-y-1">
              <p className="text-[18px] font-bold text-white">$47,200 <span className="text-[12px] font-normal text-slate-400">outstanding</span></p>
              <p className="text-[12px] text-amber-400">Overdue 60d+: $6,000 · ABC Mfg #4521</p>
            </div>
            <button type="button" className="mt-2 w-full rounded-lg bg-[#0a84ff]/20 py-1.5 text-[12px] font-medium text-[#0a84ff]">
              Remind 4521
            </button>
          </div>
        </div>

        <p className="text-[10px] text-slate-500">Delivered</p>
      </div>

      {/* Input bar */}
      <div className="absolute bottom-0 left-0 right-0 border-t border-slate-800 bg-[#000000] p-3">
        <div className="flex items-center gap-2 rounded-full bg-[#1c1c1e] px-4 py-2.5">
          <span className="text-[18px] text-slate-500">+</span>
          <span className="flex-1 text-[15px] text-slate-500">iMessage</span>
          <Mic className="h-4 w-4 text-slate-500" strokeWidth={2.25} />
        </div>
      </div>
    </div>
  );
}

function FallbackConversation() {
  return (
    <div className="relative h-full w-full bg-[#f2f2f7] px-3 pb-3 pt-4 text-[12px]">
      <div className="h-[30px]" />

      <div className="mb-2 flex items-center justify-between px-2 text-[#007aff]">
        <span className="text-xl">‹</span>
        <span className="h-5 w-5" />
        <Video className="h-5 w-5 text-[#007aff]" strokeWidth={2.2} />
      </div>

      <div className="mb-1 text-center">
        <p className="text-[15px] font-semibold text-slate-900">AI Assistant</p>
        <p className="text-[12px] text-slate-400">iMessage</p>
      </div>

      <div className="space-y-2 pb-14 text-[12.5px] leading-[1.25rem] text-slate-900">
        <p className="text-center text-[10px] text-slate-400">Today 9:41 AM</p>

        <div className="ml-auto max-w-[78%] rounded-[19px] rounded-br-md bg-[#007aff] px-3 py-2 text-white">
          Find loads Dallas to Chicago reefer
        </div>

        <div className="max-w-[86%] rounded-[19px] rounded-bl-md bg-[#e5e5ea] px-3 py-2">
          Found 3 loads:
          <br />
          1. $3,450 - ABC Trucking, vetted
          <br />
          2. $3,200 - XYZ Logistics, new MC
          <br />
          3. $3,100 - Fast Freight, vetted
          <br />
          Reply 1, 2, or 3 to book.
        </div>

        <div className="ml-auto max-w-[70%] rounded-[19px] rounded-br-md bg-[#007aff] px-3 py-2 text-white">
          [POD photo]
        </div>

        <div className="max-w-[86%] rounded-[19px] rounded-bl-md bg-[#e5e5ea] px-3 py-2">
          POD processed.
          <br />
          Load #4521 confirmed delivered.
          <br />
          Invoice generated: $3,500
          <br />
          Due: Jan 15
        </div>

        <div className="ml-auto max-w-[50%] rounded-[19px] rounded-br-md bg-[#007aff] px-3 py-2 text-white">
          AR report
        </div>

        <div className="max-w-[86%] rounded-[19px] rounded-bl-md bg-[#e5e5ea] px-3 py-2">
          $47,200 outstanding
          <br />
          Overdue 60d+: $6,000
          <br />
          ABC Manufacturing - Invoice #4521
          <br />
          Reply &quot;remind 4521&quot; to follow up.
        </div>

        <p className="px-1 text-[10px] text-slate-400">Delivered</p>
      </div>

      <div className="absolute bottom-3 left-3 right-3">
        <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2">
          <span className="text-[16px] text-slate-400">+</span>
          <span className="text-[12px] text-slate-400">iMessage</span>
          <Mic className="ml-auto h-3.5 w-3.5 text-slate-400" strokeWidth={2.25} />
        </div>
      </div>
    </div>
  );
}
