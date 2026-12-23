import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-4">
        <h1 className="text-2xl font-bold text-foreground">Contact</h1>
        <p className="text-muted-foreground">Questions about orders, payments, seller accounts or downloads?</p>
        <ul className="space-y-2 text-muted-foreground">
          <li>
            Support:{" "}
            <a className="text-primary underline" href="mailto:support@pixelmart.example">
              support@pixelmart.example
            </a>
          </li>
          <li>
            Seller applications: apply from the{" "}
            <a className="text-primary underline" href="/become-seller">
              Become a Seller
            </a>{" "}
            page.
          </li>
          <li>Payment issues: check your order status in your dashboard before retrying a payment.</li>
        </ul>
      </div>
    </main>
  );
}
