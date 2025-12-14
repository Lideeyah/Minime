
"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { BottomNav } from "@/components/ui/BottomNav";
import AutomationBuilder from "@/components/finance/AutomationBuilder";

export default function FinancePage() {
    const [activeTab, setActiveTab] = useState("overview");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [rules, setRules] = useState([
        { id: 1, name: "Save 5% of Salary", trigger: "Income > ₦100k", action: "Buy SUI" },
        { id: 2, name: "DeepBook DCA", trigger: "Daily 9:00 AM", action: "Buy 10 SUI" }
    ]);
    const [newRule, setNewRule] = useState({ name: "", trigger: "income", action: "buy_sui" });

    const handleSaveRule = () => {
        setRules([...rules, {
            id: Date.now(),
            name: newRule.name || "New Automation",
            trigger: newRule.trigger === 'income' ? 'Income Received' : 'Daily Schedule',
            action: newRule.action === 'buy_sui' ? 'Buy SUI' : 'Save 10%'
        }]);
        setIsModalOpen(false);
        setNewRule({ name: "", trigger: "income", action: "buy_sui" });
    };

    return (
        <div className="p-6 pb-24 space-y-8 relative">
            <BottomNav />
            {/* Header */}
            <header className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[#101828]">Finance</h1>
                    <p className="text-[#667085] text-sm mt-1">Fiat & On-chain assets</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 bg-[#7F56D9] text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#6941C6] transition-colors shadow-sm active:scale-95"
                >
                    <Plus size={16} />
                    <span>New Rule</span>
                </button>
            </header>

            {/* Net Worth Card */}
            <section className="bg-white p-6 rounded-[20px] shadow-[0_1px_2px_rgba(16,24,40,0.05)] border border-[#D0D5DD]">
                <div className="flex flex-col gap-1">
                    <span className="text-sm font-medium text-[#667085]">Total Net Worth</span>
                    <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-bold text-[#101828]">₦2,450,500</span>
                        <span className="text-sm font-medium text-[#12B76A] bg-[#ECFDF3] px-2 py-0.5 rounded-full">+12%</span>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-[#F2F4F7]">
                    <div>
                        <span className="text-xs font-medium text-[#667085] uppercase tracking-wider">Fiat (Bank)</span>
                        <p className="text-lg font-semibold text-[#101828] mt-1">₦2,100,000</p>
                    </div>
                    <div>
                        <span className="text-xs font-medium text-[#667085] uppercase tracking-wider">Sui (On-chain)</span>
                        <p className="text-lg font-semibold text-[#101828] mt-1">350.5 SUI</p>
                    </div>
                </div>
            </section>

            {/* Automation Builder */}
            <AutomationBuilder />

            {/* Activity Sections */}
            <div className="grid gap-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-[#101828]">Active Automations</h2>
                    <button className="text-sm text-[#7F56D9] font-medium hover:text-[#6941C6]">View all</button>
                </div>

                {rules.map((rule) => (
                    <div key={rule.id} className="bg-white p-4 rounded-2xl shadow-[0_1px_2px_rgba(16,24,40,0.05)] border border-[#D0D5DD] flex items-center justify-between">
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#F9F5FF] flex items-center justify-center text-[#7F56D9]">
                                ⚡
                            </div>
                            <div>
                                <h3 className="font-semibold text-[#101828] text-sm">{rule.name}</h3>
                                <p className="text-xs text-[#667085] mt-1">Trigger: {rule.trigger} → Action: {rule.action}</p>
                            </div>
                        </div>
                        <div className="h-2 w-2 rounded-full bg-[#12B76A]"></div>
                    </div>
                ))}
            </div>

            {/* Recent Transactions */}
            <div className="space-y-4">
                <h2 className="text-lg font-bold text-[#101828]">Recent Activity</h2>
                <div className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(16,24,40,0.05)] border border-[#D0D5DD] overflow-hidden">
                    {[
                        { title: "Salary Incoming", type: "Fiat", amount: "+₦450,000", date: "Today, 9:00 AM" },
                        { title: "Netflix Subscription", type: "Fiat", amount: "-₦4,500", date: "Yesterday" },
                        { title: "Bought SUI", type: "SUI", amount: "+50 SUI", date: "Oct 24" },
                    ].map((tx, i) => (
                        <div key={i} className="flex items-center justify-between p-4 border-b border-[#F2F4F7] last:border-0 hover:bg-[#F9FAFB]">
                            <div className="flex flex-col">
                                <span className="text-sm font-medium text-[#101828]">{tx.title}</span>
                                <span className="text-xs text-[#667085]">{tx.type} • {tx.date}</span>
                            </div>
                            <span className={`text-sm font-medium ${tx.amount.startsWith('+') ? 'text-[#12B76A]' : 'text-[#101828]'}`}>
                                {tx.amount}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Create Rule Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
                    <div
                        className="absolute inset-0"
                        onClick={() => setIsModalOpen(false)}
                    />
                    <div className="bg-white w-full max-w-md rounded-2xl p-6 animate-slide-up shadow-2xl relative z-10">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-900">New Automation Rule</h2>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-50 rounded-full transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Rule Name</label>
                                <input
                                    type="text"
                                    className="w-full rounded-xl bg-gray-50 border-transparent focus:bg-white focus:border-[#7F56D9] focus:ring-[#7F56D9] transition-all"
                                    placeholder="e.g. Save Salary"
                                    value={newRule.name}
                                    onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">If (Trigger)</label>
                                    <div className="relative">
                                        <select
                                            className="w-full rounded-xl bg-gray-50 border-transparent focus:bg-white focus:border-[#7F56D9] focus:ring-[#7F56D9] appearance-none transition-all px-4 py-2.5"
                                            value={newRule.trigger}
                                            onChange={(e) => setNewRule({ ...newRule, trigger: e.target.value })}
                                        >
                                            <option value="income">Income Received</option>
                                            <option value="time">Daily Schedule</option>
                                        </select>
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                                            <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Then (Action)</label>
                                    <div className="relative">
                                        <select
                                            className="w-full rounded-xl bg-gray-50 border-transparent focus:bg-white focus:border-[#7F56D9] focus:ring-[#7F56D9] appearance-none transition-all px-4 py-2.5"
                                            value={newRule.action}
                                            onChange={(e) => setNewRule({ ...newRule, action: e.target.value })}
                                        >
                                            <option value="buy_sui">Buy SUI</option>
                                            <option value="save">Save 10%</option>
                                        </select>
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                                            <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3 mt-8">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="flex-1 py-3 text-gray-700 font-medium bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveRule}
                                className="flex-1 py-3 text-white font-semibold bg-[#7F56D9] hover:bg-[#6941C6] rounded-xl transition-colors shadow-lg shadow-purple-500/20"
                            >
                                Create Rule
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
