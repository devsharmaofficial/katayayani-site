import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Payment Options | Katayayani Enterprises" },
  robots: { index: false, follow: false },
};

export default function PaymentOptionsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
