"use client";

import * as React from "react";

type TableHTMLAttributes = React.TableHTMLAttributes<HTMLTableElement>;

type TableHeadProps = {
  children: React.ReactNode;
  className?: string;
};

type TableRowProps = {
  children: React.ReactNode;
  className?: string;
};

type TableCellProps = {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  colSpan?: number;
};

type TableBodyProps = {
  children: React.ReactNode;
  className?: string;
};

/** Table Head component */ export function TableHead({
  children,
  className,
}: TableHeadProps) {
  return <thead className={className}>{children}</thead>;
}

/** Table Body component */ export function TableBody({
  children,
  className,
}: TableBodyProps) {
  return <tbody className={className}>{children}</tbody>;
};

/** Table Row component */ export function TableRow({
  children,
  className,
}: TableRowProps) {
  return <tr className={className}>{children}</tr>;
};

/** Table Cell component */ export function TableCell({
  children,
  className,
  style,
}: TableCellProps) {
  return <td className={className} style={style}>{children}</td>;
};

/** Table component */ export const Table = React.forwardRef<HTMLTableElement, TableHTMLAttributes>(
  function Table({ className, children, ...props }) {
    return <table className="w-full rounded-md border-border text-sm" {...props}>{children}</table>;
  }
);

TableHead.displayName = "TableHead";
TableBody.displayName = "TableBody";
TableRow.displayName = "TableRow";
TableCell.displayName = "TableCell";