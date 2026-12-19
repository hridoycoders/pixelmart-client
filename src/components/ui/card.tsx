"use client";

import * as React from "react";

type CardHeaderProps = {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
};

type CardContentProps = {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
};

type CardTitleProps = {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
};

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function Card({ className, children, ...props }) {
    return (
      <div
        className={className}
        style={{
          background: "var(--card)",
          border: "var(--border)",
          borderRadius: "var(--radius-md)",
          ...props.style,
        }}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = "Card";

export const CardHeader = React.forwardRef<HTMLDivElement, CardHeaderProps>(
  function CardHeader({ className, children, style, ...props }) {
    return (
      <div
        className={className}
        style={{
          padding: "var(--radius-sm)",
          ...style,
        }}
      >
        {children}
      </div>
    );
  }
);

CardHeader.displayName = "CardHeader";

export const CardContent = React.forwardRef<HTMLDivElement, CardContentProps>(
  function CardContent({ className, children, style, ...props }) {
    return (
      <div
        className={className}
        style={{
          padding: "var(--radius-sm)",
          ...style,
        }}
      >
        {children}
      </div>
    );
  }
);

CardContent.displayName = "CardContent";

export const CardTitle = React.forwardRef<HTMLElement, CardTitleProps>(
  function CardTitle({ className, children, style, ...props }) {
    return (
      <h3
        className={className}
        style={{
          fontSize: "1.25rem",
          fontWeight: "600",
          ...style,
        }}
      >
        {children}
      </h3>
    );
  }
);

CardTitle.displayName = "CardTitle";