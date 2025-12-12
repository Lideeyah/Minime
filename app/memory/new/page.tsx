'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Mic, Image, Tag, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function NewMemoryPage() {
    const router = useRouter();
    const [note, setNote] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [isAutoTagging, setIsAutoTagging] = useState(false);
    const [attachedImage, setAttachedImage] = useState<string | null>(null);
    const fileInputRef = React.useRef<HTMLInputElement>(null);
    const recognitionRef = React.useRef<any>(null);

    // Voice Input Handler
    const toggleMic = () => {
        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
        } else {
            if (typeof window !== 'undefined') {
                const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
                if (SpeechRecognition) {
                    const recognition = new SpeechRecognition();
                    recognition.continuous = true;
                    recognition.interimResults = true;
                    recognition.lang = 'en-US';

                    recognition.onresult = (event: any) => {
                        let interim = '';
                        for (let i = event.resultIndex; i < event.results.length; ++i) {
                            if (event.results[i].isFinal) {
                                setNote(prev => prev + " " + event.results[i][0].transcript);
                            }
                        }
                    };

                    recognition.onend = () => setIsListening(false);
                    recognitionRef.current = recognition;
                    recognition.start();
                    setIsListening(true);
                } else {
                    alert("Voice input not supported in this browser");
                }
            }
        }
    };

    // Image Handler
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setAttachedImage(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    // Tag Handlers
    const handleAddTag = () => setNote(prev => prev + " #");

    const handleAutoTag = () => {
        setIsAutoTagging(true);
        setTimeout(() => {
            const keywords: Record<string, string> = { "meet": "#work", "buy": "#shopping", "call": "#personal", "idea": "#brainstorm", "remember": "#memory" };
            let newTags = "";
            Object.keys(keywords).forEach(key => {
                if (note.toLowerCase().includes(key) && !note.includes(keywords[key])) {
                    newTags += " " + keywords[key];
                }
            });
            if (!newTags) newTags = " #verify"; // Fallback
            setNote(prev => prev + newTags);
            setIsAutoTagging(false);
        }, 800);
    };

    const handleSave = () => {
        router.push('/');
    };

    return (
        <main className="min-h-screen bg-white pb-6 px-5 pt-4 w-full max-w-[480px] mx-auto relative shadow-none flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between mb-2 sticky top-0 bg-white/95 backdrop-blur-sm py-3 z-20">
                <button onClick={() => router.back()} className="p-2 -ml-2 text-gray-500 hover:text-[#7F56D9] hover:bg-[#F9F5FF] rounded-full transition-all">
                    <ArrowLeft size={24} />
                </button>
                <span className="text-sm font-semibold text-gray-500">
                    {new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long' })}
                </span>
                <div className="w-10" />
            </div>

            {/* Editor Area */}
            <div className="flex-1 relative overflow-y-auto">
                <textarea
                    style={{ border: 'none', outline: 'none', boxShadow: 'none' }}
                    className="w-full h-full text-xl text-[#101828] placeholder:text-gray-300 resize-none p-0 leading-relaxed bg-transparent font-medium focus:ring-0"
                    placeholder="Start typing..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    autoFocus
                />

                {/* Image Preview */}
                {attachedImage && (
                    <div className="relative mt-4 mb-20 rounded-xl overflow-hidden border border-gray-100">
                        <img src={attachedImage} alt="Attachment" className="w-full h-auto object-cover max-h-[200px]" />
                        <button onClick={() => setAttachedImage(null)} className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full"><ArrowLeft size={16} className="rotate-45" /></button>
                    </div>
                )}
            </div>

            {/* Bottom Controls */}
            <div className="sticky bottom-0 bg-white pt-4 pb-8 border-t border-gray-50">
                <div className="flex items-center justify-between mb-6 px-1">
                    <div className="flex gap-4">
                        <button
                            onClick={toggleMic}
                            className={`transition-all ${isListening ? 'text-red-500 animate-pulse' : 'text-gray-400 hover:text-[#7F56D9]'}`}
                        >
                            <Mic size={24} />
                        </button>

                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="text-gray-400 hover:text-[#7F56D9] transition-colors"
                        >
                            <Image size={24} />
                        </button>

                        <button onClick={handleAddTag} className="text-gray-400 hover:text-[#7F56D9] transition-colors">
                            <Tag size={24} />
                        </button>
                    </div>

                    <button
                        onClick={handleAutoTag}
                        disabled={isAutoTagging}
                        className="text-[#9E77ED] text-sm font-semibold hover:bg-[#F9F5FF] px-3 py-1 rounded-full transition-colors flex items-center gap-1.5 disabled:opacity-50"
                    >
                        <Sparkles size={14} className={isAutoTagging ? "animate-spin" : ""} />
                        {isAutoTagging ? "Analyzing..." : "Auto-tag"}
                    </button>
                </div>

                <Button fullWidth size="lg" onClick={handleSave} disabled={!note.trim()}>
                    Save Note
                </Button>
            </div>
        </main>
    );
}
