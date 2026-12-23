import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-4 text-muted-foreground">
        <h1 className="text-2xl font-bold text-foreground">Terms &amp; Conditions</h1>
        <p>By using PixelMart you agree to the following:</p>
        <ul className="list-disc pl-6 space-y-1">
          <li>Digital products are licensed for the buyer&apos;s personal use; redistribution is prohibited.</li>
          <li>Prices and platform commission are set server-side; the displayed order total is the buyer&apos;s payment.</li>
          <li>Payments are processed by SSLCOMMERZ. An order is marked paid only after verified gateway confirmation.</li>
          <li>Seller accounts require administrator approval and must follow marketplace content rules.</li>
          <li>Download links are time-limited and issued only to the purchasing account.</li>
          <li>Abuse, fraudulent payments or attempts to bypass authorization may lead to account suspension.</li>
        </ul>
        <p>This is a demonstration marketplace document; contact support@pixelmart.example with questions.</p>
      </div>
    </main>
  );
}
