import { Noto_Sans_Thai } from "next/font/google";
import "./globals.css";

const thai = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-thai",
  display: "swap",
});

export const metadata = {
  title: "คิวร้านตัดผม",
  description: "ระบบจัดการคิวร้านตัดผมแบบ Real-time",
};

export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <body className={`${thai.variable} font-sans min-h-screen antialiased`}>{children}</body>
    </html>
  );
}
