import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-4">
        <h1 className="text-2xl font-bold text-foreground">About PixelMart</h1>
        <p className="text-muted-foreground">
          PixelMart is a multi-vendor marketplace for digital products - templates, plugins, design assets and
          more - built for creators in Bangladesh and beyond. Every purchase is settled in BDT through a
          verified payment gateway, and platform commission is deducted from seller proceeds, never added to the
          buyer&apos;s price.
        </p>
        <p className="text-muted-foreground">
          Buyers get instant access to purchased downloads through short-lived signed links. Sellers manage their
          catalog, sales and earnings from a dedicated dashboard, and every seller account is reviewed by an
          administrator before activation.
        </p>
        <Link href="/explore" className="inline-block text-primary underline">Explore products</Link>
      </div>
    </main>
  );
}
