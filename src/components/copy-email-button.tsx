"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CopyEmailButtonProps {
  email: string;
  compact?: boolean;
  className?: string;
}

export function CopyEmailButton({
  email,
  compact = false,
  className,
}: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setStatusMessage(`Copied ${email} to clipboard.`);
    } catch {
      setStatusMessage(`Email: ${email}`);
    }

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  return (
    <>
      <span role="status" aria-live="polite" className="sr-only">
        {statusMessage}
      </span>
      <Button
        type="button"
        variant="outline"
        size="default"
        onClick={handleCopy}
        aria-label={copied ? `Copied ${email}` : `Copy email address ${email}`}
        className={cn(
          "gap-1.5 text-xs font-medium hover:bg-[var(--color-surface)] hover:border-[var(--color-ink)]",
          compact ? "px-2.5" : "px-3",
          className
        )}
      >
        {copied ? (
          <Check size={14} strokeWidth={1.5} aria-hidden="true" className="text-[var(--color-accent)]" />
        ) : (
          <Copy size={14} strokeWidth={1.5} aria-hidden="true" className="text-[var(--color-muted)]" />
        )}
        <span>{copied ? "Copied" : compact ? "Email" : "Copy Email"}</span>
      </Button>
    </>
  );
}
