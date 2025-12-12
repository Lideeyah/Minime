import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "../styles/globals.css";
import { IntegrationProvider } from "@/context/IntegrationContext";
import { UIProvider } from "@/context/UIContext";
import { SuiProvider } from "@/components/providers/SuiProvider";

const plusJakarta = Plus_Jakarta_Sans({
    subsets: ["latin"],
    variable: "--font-jakarta",
    weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
    title: "Minime - AI Life Companion",
    description: "Your life, remembered and automated. Secured on Sui.",
    manifest: "/manifest.json",
    themeColor: "#F7F8FA",
    viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={`${plusJakarta.variable} font-sans bg-[#F7F8FA] text-[#101828]`}>
                <SuiProvider>
                    <IntegrationProvider>
                        <UIProvider>
                            <main className="container min-h-screen mx-auto max-w-[480px] bg-[#F7F8FA] shadow-none">
                                {children}
                            </main>
                        </UIProvider>
                    </IntegrationProvider>
                </SuiProvider>
            </body>
        </html>
    );
}
