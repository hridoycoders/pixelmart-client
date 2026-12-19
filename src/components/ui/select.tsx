"use client";

import * as React from "react";

export function SelectTrigger({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={className} {...props}><slot /></div>;
}

export function SelectValue({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={className} {...props}><slot /></span>;
}

export function SelectContent({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={className}
      style={{
        // Prevent scroll on narrow devices
        overflowX: "hidden",
      }}
      {...props}
    >
      <slot />
    </div>
  );
}

export function SelectItem({
  children,
  value,
  className,
  ...props
}: React.HTMLAttributes<HTMLOptionElement> & { value: string }) {
  return (
    <option
      value={value}
      className={className}
      {...props}
    >
      {children}
    </option>
  );
}

export function Select({
  children,
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={className}
      {...props}
    >
      {children}
    </select>
  );
}