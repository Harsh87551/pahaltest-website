import { DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["700"],
  style: ["italic"],
});

export const metadata = {
  title: "Pahal Test by Pahal Design | Mock Tests, Study Material & Past Papers",
  description:
    "Mock tests, study material and past papers for NID, NIFT, UCEED, CEED, NATA, JEE Paper 2 and BFA entrance exams.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={`${dmSans.variable} ${fraunces.variable}`}>
      <head>
        <meta name="theme-color" content="#fffaf0" />
      </head>
      <body>{children}</body>
    </html>
  );
}
