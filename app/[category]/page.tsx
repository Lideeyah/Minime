'use client';

import React from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Clock, Filter, Plus } from 'lucide-react';
import { BottomNav } from '@/components/ui/BottomNav';

// Map IDs to friendly names and colors if needed
const categoryConfig: Record<string, { name: string; color: string }> = {
    health: { name: 'Health', color: '#FEF0C7' },
    work: { name: 'Work', color: '#F9F5FF' },
    learning: { name: 'Learning', color: '#EFF8FF' },
    personal: { name: 'Personal', color: '#FFF1F3' },
    errands: { name: 'Errands', color: '#FFFAEB' },
    // finance is handled by its own page usually, but good fallback
    finance: { name: 'Money', color: '#ECFDF3' },
};

export default function CategoryPage() {
    const router = useRouter();
    const params = useParams();
    const categoryId = params?.category as string;

    const config = categoryConfig[categoryId] || { name: categoryId, color: '#F2F4F7' };
    const displayName = config.name ? config.name.charAt(0).toUpperCase() + config.name.slice(1) : categoryId;

    return (
        <main className="min-h-screen bg-[#F7F8FA] pb-24 px-5 pt-8 w-full max-w-[480px] mx-auto relative shadow-none">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                    <button onClick={() => router.back()} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
                        <ArrowLeft size={24} />
                    </button>
                    <h1 className="text-2xl font-bold text-[#101828]">{displayName}</h1>
                </div>
                <div className="flex gap-2">
                    <button className="p-2 text-gray-400 hover:text-[#7F56D9] transition-colors"><Filter size={20} /></button>
                </div>
            </div>

            {/* Empty State / Placeholder Content */}
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: config.color }}>
                    <Clock size={32} className="opacity-50" />
                </div>
                <h3 className="text-[#101828] font-semibold text-lg mb-2">No updates yet</h3>
                <p className="text-[#667085] text-sm max-w-[240px]">
                    You haven't added any {displayName ? displayName.toLowerCase() : 'category'} related items recently.
                </p>
                <button
                    onClick={() => router.push('/memory/new')}
                    className="mt-6 text-[#7F56D9] font-semibold text-sm hover:underline"
                >
                    + Add a new memory
                </button>
            </div>

            <BottomNav />
        </main>
    );
}
