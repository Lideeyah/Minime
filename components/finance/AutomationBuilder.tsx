
"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";

export default function AutomationBuilder() {
    return (
        <div className="bg-white p-6 rounded-[20px] shadow-sm border border-[#D0D5DD]">
            <h3 className="font-bold text-[#101828] mb-4">Create New Automation</h3>

            <div className="space-y-4">
                {/* Trigger Section */}
                <div className="p-4 bg-[#F9FAFB] rounded-xl border border-[#EAECF0]">
                    <span className="text-xs font-bold text-[#7F56D9] uppercase tracking-wide">If (Trigger)</span>
                    <div className="mt-2 flex gap-2">
                        <select className="bg-white border border-[#D0D5DD] rounded-lg px-3 py-2 text-sm text-[#101828] w-full focus:ring-2 focus:ring-[#7F56D9] outline-none">
                            <option>My Balance Drops Below</option>
                            <option>I Receive Income</option>
                            <option>I Spend at Merchant</option>
                            <option>Every Week</option>
                        </select>
                        <input
                            type="text"
                            placeholder="Value (e.g. 5000)"
                            className="bg-white border border-[#D0D5DD] rounded-lg px-3 py-2 text-sm text-[#101828] w-1/3 focus:ring-2 focus:ring-[#7F56D9] outline-none"
                        />
                    </div>
                </div>

                <div className="flex justify-center -my-2 relative z-10">
                    <div className="bg-[#F2F4F7] p-2 rounded-full border border-[#D0D5DD]">
                        <ArrowRight size={16} className="text-[#667085]" />
                    </div>
                </div>

                {/* Action Section */}
                <div className="p-4 bg-[#F9FAFB] rounded-xl border border-[#EAECF0]">
                    <span className="text-xs font-bold text-[#12B76A] uppercase tracking-wide">Then (Action)</span>
                    <div className="mt-2 flex gap-2">
                        <select className="bg-white border border-[#D0D5DD] rounded-lg px-3 py-2 text-sm text-[#101828] w-full focus:ring-2 focus:ring-[#12B76A] outline-none">
                            <option>Buy SUI</option>
                            <option>Transfer to Savings</option>
                            <option>Send Notification</option>
                            <option>Mint Receipt NFT</option>
                        </select>
                        <input
                            type="text"
                            placeholder="Amount"
                            className="bg-white border border-[#D0D5DD] rounded-lg px-3 py-2 text-sm text-[#101828] w-1/3 focus:ring-2 focus:ring-[#12B76A] outline-none"
                        />
                    </div>
                </div>

                <button className="w-full bg-[#7F56D9] text-white font-medium py-3 rounded-xl hover:bg-[#6941C6] transition-all shadow-sm">
                    Activate Rule
                </button>
            </div>
        </div>
    );
}
