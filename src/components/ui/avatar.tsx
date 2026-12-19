"use client";

import { cn } from "@/lib/utils";

export function Avatar({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "relative size-10 rounded-full overflow-hidden flex items-center justify-center",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function AvatarImage({
  src,
  alt,
  className,
  ...props
}: React.ImgHTMLAttributes<HTMLImageElement>) {
  return <img src={src} alt={alt} className={cn("object-cover w-full h-full", className)} {...props} />;
}

export function AvatarFallback({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex size-10 items-center justify-center rounded-full bg-muted/50", className)}
      {...props}
    >
      {children}
    </div>
  );
}