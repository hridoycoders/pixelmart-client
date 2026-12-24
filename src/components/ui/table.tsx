import * as React from "react";
import { cn } from "@/lib/utils";

type TableProps = React.TableHTMLAttributes<HTMLTableElement>;

export function Table({ className, children, ...props }: TableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
      <table className={cn("w-full border-collapse text-sm", className)} {...props}>
        {children}
      </table>
    </div>
  );
}

export function TableHead({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <thead className={cn("border-b border-border bg-muted/60 text-left", className)}>
      {children}
    </thead>
  );
}

export function TableBody({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <tbody className={cn("divide-y divide-border/70", className)}>{children}</tbody>;
}

export function TableRow({
  children,
  className,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLTableRowElement>;
}) {
  return (
    <tr className={cn("align-middle transition-colors hover:bg-muted/40", className)} onClick={onClick}>
      {children}
    </tr>
  );
}

export function TableHeaderCell({
  children,
  className,
  colSpan,
}: {
  children: React.ReactNode;
  className?: string;
  colSpan?: number;
}) {
  return (
    <th
      scope="col"
      colSpan={colSpan}
      className={cn(
        "px-4 py-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase whitespace-nowrap",
        className
      )}
    >
      {children}
    </th>
  );
}

export function TableCell({
  children,
  className,
  style,
  colSpan,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  colSpan?: number;
}) {
  return (
    <td colSpan={colSpan} style={style} className={cn("px-4 py-3 align-middle", className)}>
      {children}
    </td>
  );
}
