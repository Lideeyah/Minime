import type { Metadata } from "next";
import { DM_Sans, Space_Grotesk } from "next/font/google";
import "../styles/globals.css";

const dmSans = DM_Sans({
    subsets: ["latin"],
    variable: "--font-dm-sans",
    weight: ["400", "500", "700"],
});

const spaceGrotesk = Space_Grotesk({
    subsets: ["latin"],
    variable: "--font-space-grotesk",
    weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
    title: "Minime - Your AI Companion",
    description: "Your life, remembered. Your tasks, automated.",
    manifest: "/manifest.json",
    themeColor: "#4C7EFF",
    viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={`${dmSans.variable} ${spaceGrotesk.variable}`}>
                <div className="container">
                    {children}
                </div>
            </body>
        </html>
    );
}
