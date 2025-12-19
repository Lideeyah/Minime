"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Wallet,
  ArrowRight,
  CheckCircle,
  Mail,
  Calendar,
  Camera,
  Smartphone,
  Zap,
  Shield,
} from "lucide-react";
import styles from "./styles.module.css";
import clsx from "clsx";
import { useIntegrations } from "@/context/IntegrationContext";
import { useUser } from "@/context/UserContext";
import { ConnectButton, useCurrentAccount } from "@mysten/dapp-kit";

type Step = "profile" | "permissions" | "wallet" | "shortcuts" | "walkthrough";

export default function OnboardingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep] = useState<Step>("profile");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const { toggleConnection, isConnected, refreshIntegrations } = useIntegrations();
  const { profile, saveProfile } = useUser();

  // Real Wallet Hook
  const currentAccount = useCurrentAccount();
  const [walletConnected, setWalletConnected] = useState(false);
  const [authLoading, setAuthLoading] = useState<string | null>(null);
  const [sponsoredTxs, setSponsoredTxs] = useState(true);
  const [connectionBanner, setConnectionBanner] = useState<
    | { type: "success" | "error"; message: string }
    | null
  >(null);

  useEffect(() => {
    if (currentAccount?.address) {
      setWalletConnected(true);
      if (!isConnected("sui_wallet")) {
        toggleConnection("sui_wallet");
      }
    }
  }, [currentAccount, toggleConnection, isConnected]);

  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setEmail(profile.email);
    }
  }, [profile]);

  const nextStep = (next: Step) => setStep(next);

  const handleProfileContinue = () => {
    saveProfile({ name, email });
    nextStep("permissions");
  };

  const handleGoogleConnect = () => {
    if (!email) {
      setConnectionBanner({ type: "error", message: "Please add your email before connecting Google." });
      return;
    }
    setAuthLoading("gcal");
    const redirect = encodeURIComponent("/onboarding");
    const target = `/api/oauth/google/start?email=${encodeURIComponent(email)}&redirect=${redirect}`;
    window.location.href = target;
  };

  const handlePopupAuth = (
    provider: "google" | "outlook" | "apple",
    id: string,
    context: "auth" | "enoki" = "auth",
  ) => {
    if (typeof window !== "undefined") {
      setAuthLoading(id);
      // Simulate a realistic OAuth popup flow
      const width = 500;
      const height = 600;
      const left = window.screen.width / 2 - width / 2;
      const top = window.screen.height / 2 - height / 2;

      const popup = window.open(
        "about:blank",
        "auth_popup",
        `width=${width},height=${height},top=${top},left=${left}`,
      );

      if (popup) {
        const title =
          context === "enoki"
            ? `Creating ${provider} Wallet...`
            : `Connecting to ${provider}...`;

        popup.document.write(`
                    <html>
                        <body style="font-family: system-ui; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; background: #fff;">
                            <div style="margin-bottom: 20px;">
                                <div style="width: 48px; height: 48px; background: #f0f0f0; border-radius: 12px;"></div>
                            </div>
                            <h2 style="color: #333; margin-bottom: 8px;">${title}</h2>
                            <p style="color: #666; font-size: 14px;">Please wait while we verify your credentials.</p>
                            <div style="margin-top: 20px; width: 40px; height: 40px; border: 3px solid #f3f3f3; border-top: 3px solid #3498db; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                            <style>@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }</style>
                        </body>
                    </html>
                `);

        setTimeout(() => {
          popup.close();
          if (context === "auth") toggleConnection(id);
          if (context === "enoki") {
            toggleConnection("sui_wallet");
            setWalletConnected(true); // Simulate Enoki success
          }
          setAuthLoading(null);
        }, 2000);
      } else {
        setAuthLoading(null);
        alert("Please allow popups to connect your account.");
      }
    }
  };

  const searchSignature = useMemo(() => searchParams?.toString(), [searchParams]);

  useEffect(() => {
    if (!searchSignature) return;
    const params = new URLSearchParams(searchSignature);
    const integration = params.get("integration");
    const statusParam = params.get("status");
    const message = params.get("message");

    if (integration === "google") {
      if (statusParam === "success") {
        setConnectionBanner({ type: "success", message: "Google Calendar connected successfully." });
        refreshIntegrations();
      } else if (statusParam === "error" && message) {
        setConnectionBanner({ type: "error", message });
      }
      router.replace("/onboarding");
    }
  }, [searchSignature, refreshIntegrations, router]);

  return (
    <div className={styles.container}>
      {/* Step 1: User Details */}
      {step === "profile" && (
        <div className={clsx(styles.step, styles.fadeIn)}>
          <div className="w-12 h-12 bg-[#F9F5FF] rounded-full flex items-center justify-center mb-6 text-[#7F56D9] font-bold text-xl">
            1
          </div>
          <h2 className={styles.heading}>Let's set you up</h2>
          <p className={styles.subtext}>
            Hi! I'm Minime. I'll help you automate your day.
          </p>

          <div className="flex justify-center my-6">
            <div className="w-24 h-24 bg-[#F2F4F7] rounded-full flex items-center justify-center border-2 border-dashed border-[#D0D5DD] cursor-pointer hover:bg-[#EAECF0] transition-colors relative">
              <Camera size={24} className="text-[#98A2B3]" />
              <div className="absolute bottom-0 right-0 bg-[#7F56D9] p-1.5 rounded-full border-2 border-white">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
            </div>
          </div>

          <div className="space-y-4 w-full">
            <div>
              <label className="text-xs font-semibold text-[#344054] mb-1 block">
                Full Name
              </label>
              <Input
                placeholder="e.g. Alex Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#344054] mb-1 block">
                Email
              </label>
              <Input
                placeholder="alex@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className={styles.actions}>
            <Button disabled={!name || !email} onClick={handleProfileContinue}>
              Continue
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Permissions */}
      {step === "permissions" && (
        <div className={clsx(styles.step, styles.fadeIn)}>
          <div className="w-12 h-12 bg-[#F9F5FF] rounded-full flex items-center justify-center mb-6 text-[#7F56D9] font-bold text-xl">
            2
          </div>
          <h2 className={styles.heading}>Connect your Apps</h2>
          <p className={styles.subtext}>
            I need access to these to automate your tasks.
          </p>

          {connectionBanner && (
            <div
              className={clsx(
                "w-full rounded-xl px-4 py-3 text-sm mb-4",
                connectionBanner.type === "success"
                  ? "bg-[#ecfdf3] text-[#027a48] border border-[#abefc6]"
                  : "bg-[#fef3f2] text-[#b42318] border border-[#fee4e2]",
              )}
            >
              {connectionBanner.message}
            </div>
          )}

          <div className="space-y-3 w-full mt-6">
            <div className="p-4 border border-[#EAECF0] rounded-2xl bg-white shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#E0F2FE] flex items-center justify-center text-[#026AA2]">
                    <Calendar size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#101828]">
                      Google Calendar
                    </h3>
                    <p className="text-[11px] text-[#667085]">
                      Real-time sync for tasks & automations
                    </p>
                  </div>
                </div>
                {isConnected("gcal") && (
                  <span className="text-[10px] font-semibold text-[#12B76A] bg-[#ECFDF3] px-2 py-1 rounded-full">
                    Connected
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3 mt-4 text-[11px] text-[#667085]">
                <div className="rounded-xl bg-[#F9FAFB] p-3">
                  <p className="font-semibold text-[#101828] text-xs">Scopes</p>
                  <p>Read/Write events</p>
                </div>
                <div className="rounded-xl bg-[#F9FAFB] p-3">
                  <p className="font-semibold text-[#101828] text-xs">Used For</p>
                  <p>Scheduling + automations</p>
                </div>
              </div>
              <Button
                size="sm"
                className="mt-4 w-full"
                variant={isConnected("gcal") ? "primary" : "secondary"}
                onClick={handleGoogleConnect}
                isLoading={authLoading === "gcal"}
              >
                {isConnected("gcal") ? "Reauthorize Google" : "Connect Google"}
              </Button>
            </div>

            <div className="p-4 border border-[#E4E7EC] rounded-2xl bg-gradient-to-r from-[#F4F6FB] to-white shadow-inner">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#0078D4] flex items-center justify-center text-white">
                    <Mail size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#101828]">
                      Outlook 365
                    </h3>
                    <p className="text-[11px] text-[#667085]">Secure via Microsoft OAuth</p>
                  </div>
                </div>
                <span className="text-[10px] font-semibold text-[#B54708] bg-[#FFFAEB] px-2 py-1 rounded-full">
                  Preview
                </span>
              </div>
              <ul className="text-[11px] text-[#475467] mt-3 space-y-2">
                <li>• Separate work & personal calendars</li>
                <li>• Deep sync with Teams & Planner</li>
                <li>• Admin consent flow mirrored for demo</li>
              </ul>
              <Button
                size="sm"
                className="mt-4 w-full"
                variant="secondary"
                onClick={() => handlePopupAuth("outlook", "outlook")}
                isLoading={authLoading === "outlook"}
              >
                {isConnected("outlook") ? "Connected" : "Launch Microsoft OAuth"}
              </Button>
              <p className="text-[10px] text-center text-[#667085] mt-2">
                This is a guided mock while we finish the production integration.
              </p>
            </div>
          </div>

          <div className={styles.actions}>
            <Button onClick={() => nextStep("wallet")}>Continue</Button>
          </div>
        </div>
      )}

      {/* Step 3: Wallet (Enoki & Slush) */}
      {step === "wallet" && (
        <div className={clsx(styles.step, styles.fadeIn)}>
          <div className="w-12 h-12 bg-[#F9F5FF] rounded-full flex items-center justify-center mb-6 text-[#7F56D9] font-bold text-xl">
            3
          </div>
          <h2 className={styles.heading}>Financial Automation</h2>
          <p className={styles.subtext}>
            Create a wallet to automate payments.
          </p>

          <div className="w-full mt-6 space-y-6">
            {!walletConnected ? (
              <>
                {/* Enoki Creation */}
                <div className="border border-[#EAECF0] rounded-2xl p-5 bg-white shadow-sm">
                  <h3 className="font-semibold text-[#101828] mb-1 text-center">
                    Create Wallet with Enoki
                  </h3>
                  <p className="text-xs text-[#667085] mb-4 text-center">
                    No seed phrases. Log in with social.
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() =>
                        handlePopupAuth("google", "sui_wallet", "enoki")
                      }
                      className="flex items-center justify-center py-2.5 px-4 border border-[#D0D5DD] rounded-lg hover:bg-[#F9FAFB] transition-all bg-white text-sm font-medium text-[#344054]"
                    >
                      Google
                    </button>
                    <button
                      onClick={() =>
                        handlePopupAuth("apple", "sui_wallet", "enoki")
                      }
                      className="flex items-center justify-center py-2.5 px-4 border border-[#D0D5DD] rounded-lg hover:bg-[#F9FAFB] transition-all bg-white text-sm font-medium text-[#344054]"
                    >
                      Apple
                    </button>
                  </div>
                </div>

                {/* Divider */}
                <div className="relative flex items-center">
                  <div className="flex-grow border-t border-gray-200"></div>
                  <span className="flex-shrink-0 mx-4 text-gray-400 text-xs">
                    or connect existing
                  </span>
                  <div className="flex-grow border-t border-gray-200"></div>
                </div>

                {/* Slush Connection */}
                <div className="flex justify-center">
                  <ConnectButton className="bg-[#101828] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#1D2939]" />
                </div>
              </>
            ) : (
              <div className="border border-[#7F56D9] bg-[#F9F5FF] rounded-2xl p-6 text-center animate-pulse-once">
                <div className="w-16 h-16 bg-[#F4EBFF] rounded-full flex items-center justify-center mx-auto mb-4 text-[#7F56D9]">
                  <CheckCircle size={32} />
                </div>
                <h3 className="font-semibold text-[#6941C6] mb-1">
                  Wallet Connected
                </h3>
                <p className="text-xs text-[#6941C6] mb-0 font-mono">
                  0x...{currentAccount?.address?.slice(-4) || "Enoki"}
                </p>
              </div>
            )}

            {/* Sponsored Transactions Toggle */}
            <div className="flex items-center justify-between p-4 bg-[#F2F4F7] rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#FFF] flex items-center justify-center text-[#F79009] shadow-sm">
                  <Zap size={16} fill="currentColor" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#101828]">
                    Sponsored Transactions
                  </h3>
                  <p className="text-[10px] text-[#667085]">
                    We pay your gas fees.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSponsoredTxs(!sponsoredTxs)}
                className={clsx(
                  "w-11 h-6 rounded-full transition-colors relative",
                  sponsoredTxs ? "bg-[#7F56D9]" : "bg-[#D0D5DD]",
                )}
              >
                <div
                  className={clsx(
                    "w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform shadow-sm",
                    sponsoredTxs ? "left-[22px]" : "left-0.5",
                  )}
                />
              </button>
            </div>
          </div>

          <div className={styles.actions}>
            <Button onClick={() => nextStep("shortcuts")}>
              {walletConnected ? "Continue" : "Skip"}
            </Button>
          </div>
        </div>
      )}

      {/* Step 4: Shortcuts */}
      {step === "shortcuts" && (
        <div className={clsx(styles.step, styles.fadeIn)}>
          <div className="w-12 h-12 bg-[#F9F5FF] rounded-full flex items-center justify-center mb-6 text-[#7F56D9] font-bold text-xl">
            4
          </div>
          <h2 className={styles.heading}>Fast Access</h2>
          <p className={styles.subtext}>
            Enable shortcuts to use Minime anywhere.
          </p>

          <div className="space-y-4 w-full mt-8">
            <div className="flex items-center justify-between p-4 border border-[#EAECF0] rounded-xl bg-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#F2F4F7] flex items-center justify-center text-[#667085]">
                  <Smartphone size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#101828]">
                    Lock Screen Widget
                  </h3>
                  <p className="text-[10px] text-[#667085]">One tap access</p>
                </div>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => alert("Widget added (Simulated)")}
              >
                Enable
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 border border-[#EAECF0] rounded-xl bg-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#F2F4F7] flex items-center justify-center text-[#667085]">
                  <Zap size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#101828]">
                    Power Button
                  </h3>
                  <p className="text-[10px] text-[#667085]">
                    Double tap to talk
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => alert("Shortcut enabled (Simulated)")}
              >
                Enable
              </Button>
            </div>
          </div>

          <div className={styles.actions}>
            <Button onClick={() => nextStep("walkthrough")}>
              Finish Setup
            </Button>
          </div>
        </div>
      )}

      {/* Step 5: Walkthrough */}
      {step === "walkthrough" && (
        <div className={clsx(styles.step, styles.fadeIn)}>
          <div className="w-16 h-16 bg-gradient-to-br from-[#7F56D9] to-[#9E77ED] rounded-[24px] flex items-center justify-center shadow-lg mb-6 text-white text-3xl">
            ✨
          </div>
          <h2 className={styles.heading}>You're all set!</h2>
          <p className={styles.subtext}>I'm ready to automate your tasks.</p>

          <div className="space-y-3 w-full mt-8 text-left">
            <p className="text-xs font-bold text-[#344054] uppercase tracking-wider mb-2">
              Try saying...
            </p>

            <div className="bg-white p-3 rounded-xl border border-[#EAECF0] text-sm text-[#101828]">
              "Schedule a meeting for tomorrow at 3 PM."
            </div>
            <div className="bg-white p-3 rounded-xl border border-[#EAECF0] text-sm text-[#101828]">
              "Send a weekly email to my team every Tuesday."
            </div>
            <div className="bg-white p-3 rounded-xl border border-[#EAECF0] text-sm text-[#101828]">
              "Transfer 5 SUI to my savings vault."
            </div>
          </div>

          <div className={styles.actions}>
            <Button
              onClick={() => router.push("/home")}
              rightIcon={<ArrowRight size={18} />}
            >
              Go to Dashboard
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
