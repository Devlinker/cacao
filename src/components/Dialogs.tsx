"use client";

import React, { useEffect, useRef, useState } from "react";
import { CartLine, getCartTotalCents } from "@/lib/cart";
import { formatCents } from "@/lib/flavors";
import { CloseIcon } from "./Icons";

interface BasketDialogProps {
  open: boolean;
  lines: CartLine[];
  onClose: () => void;
  onRemoveLine: (id: string) => void;
  onExploreRange: () => void;
}

export function BasketDialog({
  open,
  lines,
  onClose,
  onRemoveLine,
  onExploreRange,
}: BasketDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const totalCents = getCartTotalCents(lines);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="basket-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="brisk-dialog"
    >
      <div className="p-6 sm:p-7 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <h2
            id="basket-dialog-title"
            className="font-display uppercase text-[24px] leading-none tracking-[-0.03em]"
          >
            Your basket
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full border border-[#17201C]/25 flex items-center justify-center hover:bg-[#17201C] hover:text-[#F5EFE2] transition-colors cursor-pointer shrink-0"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {lines.length === 0 ? (
          <p className="text-[15px] text-[#17201C]/75 py-4">
            Your basket is empty.
          </p>
        ) : (
          <>
            <ul className="divide-y divide-[#17201C]/12 border-y border-[#17201C]/12">
              {lines.map((line) => (
                <li
                  key={line.id}
                  className="py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold leading-snug text-[#17201C]">
                      {line.label}
                    </div>
                    <div className="font-mono-brisk text-[12.5px] text-[#17201C]/70 mt-0.5">
                      {formatCents(line.priceCents)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveLine(line.id)}
                    aria-label={`Remove ${line.label}`}
                    className="px-3 py-1.5 rounded-full text-[12px] font-semibold border border-[#17201C]/25 hover:bg-[#17201C] hover:text-[#F5EFE2] transition-colors cursor-pointer shrink-0"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[14px] font-semibold uppercase tracking-[0.04em] text-[#17201C]/75">
                Total
              </span>
              <span className="font-mono-brisk text-[18px] font-bold text-[#17201C]">
                {formatCents(totalCents)}
              </span>
            </div>
          </>
        )}

        <button
          type="button"
          onClick={() => {
            onClose();
            onExploreRange();
          }}
          className="h-[46px] w-full rounded-full bg-[#17201C] text-[#F5EFE2] font-semibold text-[14px] hover:bg-[#264E40] transition-colors cursor-pointer"
        >
          Explore the range
        </button>
      </div>
    </dialog>
  );
}

interface UpdatesDialogProps {
  open: boolean;
  onClose: () => void;
}

export function UpdatesDialog({ open, onClose }: UpdatesDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setSubmitted(false);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) {
      e.currentTarget.reportValidity();
      return;
    }
    setSubmitted(true);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="updates-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="brisk-dialog"
    >
      <div className="p-6 sm:p-7 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <h2
            id="updates-dialog-title"
            className="font-display uppercase text-[24px] leading-none tracking-[-0.03em]"
          >
            Brisk updates
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full border border-[#17201C]/25 flex items-center justify-center hover:bg-[#17201C] hover:text-[#F5EFE2] transition-colors cursor-pointer shrink-0"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="py-4 flex flex-col gap-4">
            <p
              role="status"
              className="text-[15px] font-semibold text-[#17201C] bg-[#C5D59D]/65 px-4 py-3 rounded-xl"
            >
              Signup preview complete.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="h-[46px] w-full rounded-full bg-[#17201C] text-[#F5EFE2] font-semibold text-[14px] cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <p className="font-mono-brisk text-[13px] text-[#17201C]/75">
              Drop your email for seasonal flavor previews and limited 3-pack drops.
            </p>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="brisk-updates-email"
                className="text-[13px] font-semibold text-[#17201C]"
              >
                Your email
              </label>
              <input
                id="brisk-updates-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-[46px] px-4 rounded-xl border border-[#17201C]/28 bg-white/80 text-[#17201C] text-[14.5px] placeholder:text-[#17201C]/40"
              />
            </div>

            <button
              type="submit"
              className="h-[46px] w-full rounded-full bg-[#17201C] text-[#F5EFE2] font-semibold text-[14px] hover:bg-[#264E40] transition-colors cursor-pointer"
            >
              Preview signup
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}

