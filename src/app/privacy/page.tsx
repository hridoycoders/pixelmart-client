import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-4 text-muted-foreground">
        <h1 className="text-2xl font-bold text-foreground">Privacy Policy</h1>
        <p>PixelMart collects only the data needed to operate the marketplace:</p>
        <ul className="list-disc pl-6 space-y-1">
          <li>Account data (name, email) managed by our authentication provider.</li>
          <li>Order, payment-reference and cart records needed to deliver purchases.</li>
          <li>Seller application details you submit for review.</li>
        </ul>
        <p>
          We never store card numbers, CVV, PINs or banking credentials - payments are handled entirely by the
          SSLCOMMERZ hosted payment page. Payment status is only updated after server-side verification with the
          gateway.
        </p>
        <p>
          Digital product files are stored privately and delivered through short-lived signed links issued only to
          the buyer who owns the order. We do not sell personal data.
        </p>
        <p>Contact support@pixelmart.example for data questions.</p>
      </div>
    </main>
  );
}
