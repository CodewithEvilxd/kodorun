"use client";

import { useState } from "react";
import { FAQ_ITEMS } from "@/data/kodorun";
import { KubaiIcon } from "@/lib/kubai";
import { TrazoSpeechBubble, TrazoCrayonUnderline } from "@/lib/trazo";

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="relative text-center">
          <span
            className="absolute -top-2 right-6 hidden cursor-pointer md:inline-block"
            aria-hidden="true"
          >
            <TrazoSpeechBubble size={40} rotate={10} />
          </span>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[var(--accent)]">
            Questions &amp; Answers
          </p>
          <h2 className="mt-3 font-display text-[2rem] font-semibold tracking-[-0.04em] text-[var(--text-primary)] sm:text-[2.5rem]">
            How KodoRun keeps remote dev{" "}
            <span className="relative inline-block">
              fast and private.
              <TrazoCrayonUnderline variant="wave" color="var(--accent)" className="mt-0.5 opacity-80" />
            </span>
          </h2>
        </div>

        <div className="mt-10 divide-y divide-[var(--divide)] px-1 sm:px-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="py-4 sm:py-5">
                <button
                  type="button"
                  data-kubai-trigger
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="font-display text-[15.5px] font-semibold tracking-[-0.015em] text-[var(--text-primary)] sm:text-[16.5px]">
                    {item.q}
                  </span>
                  <span
                    className={`shrink-0 text-[var(--text-secondary)] transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[var(--accent)]" : ""
                    }`}
                  >
                    <KubaiIcon name="chevron-down" mode="line" size={18} trigger="parent" />
                  </span>
                </button>
                {isOpen && (
                  <p className="mt-3 pr-6 text-[14px] leading-[1.68] text-[var(--text-secondary)]">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
