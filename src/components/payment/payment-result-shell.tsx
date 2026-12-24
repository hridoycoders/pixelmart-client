import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";
import { cn } from "@/lib/utils";

type Tone = "success" | "warning" | "danger" | "info";

const TONE_ICON: Record<Tone, string> = {
  success: "bg-success/12 text-success ring-success/20",
  warning: "bg-warning/12 text-warning ring-warning/20",
  danger: "bg-destructive/12 text-destructive ring-destructive/20",
  info: "bg-primary-soft text-primary ring-primary/20",
};

/**
 * Centered result card used by the payment outcome pages. Root layout already
 * provides <main>, so this renders a section wrapper only.
 */
export function PaymentResultShell({
  tone,
  icon: Icon,
  eyebrow = "Payment",
  title,
  description,
  children,
  actions,
}: {
  tone: Tone;
  icon: LucideIcon;
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="container-page py-10 sm:py-16">
      <div className="mx-auto max-w-2xl">
        <FadeIn>
          <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-card">
            <div className="hero-glow relative h-24 border-b border-border/70" aria-hidden="true" />
            <div className="space-y-6 px-5 pb-7 sm:px-8 sm:pb-8">
              <div className="-mt-12 flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
                <span
                  className={cn(
                    "inline-flex size-16 items-center justify-center rounded-2xl bg-card ring-8",
                    TONE_ICON[tone]
                  )}
                >
                  <Icon className="size-7" aria-hidden="true" />
                </span>
              </div>

              <div className="space-y-2">
                <p className="eyebrow">{eyebrow}</p>
                <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {title}
                </h1>
                {description ? (
                  <div className="space-y-2 text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
                    {description}
                  </div>
                ) : null}
              </div>

              {children}

              {actions ? (
                <div className="flex flex-col gap-2 border-t border-border/70 pt-5 sm:flex-row">
                  {actions}
                </div>
              ) : null}
            </div>
          </section>
        </FadeIn>
      </div>
    </div>
  );
}
