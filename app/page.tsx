'use client';

import React, { useState, useEffect, useRef } from 'react';
// import client from './lib/client'; // Uncomment if using Apollo
import { gql } from '@apollo/client';
import Link from 'next/link';
import { GoogleGenerativeAI } from "@google/generative-ai"; 
import { 
  Calendar, MapPin, Bell, Search, Zap, 
  Smartphone, Star, X, ChevronRight, 
  Briefcase, CheckCircle, TrendingUp, BookOpen,
  DollarSign, Clock, AlertTriangle, PlayCircle, 
  FileText, Download, Award, Lock, PenTool, Ticket,
  Building2, Users, Sparkles, Flame, MousePointer2,
  Menu, Globe, ShieldCheck, Loader2, ArrowUpRight, // ✅ Fixed Import
  Mic, MicOff, Volume2, VolumeX, Send, Bot, MessageCircle, BrainCircuit, Heart, Unlock, ThumbsUp
} from 'lucide-react';

// --- 🔑 API KEY ---
const API_KEY = "YOUR_GEMINI_API_KEY_HERE"; 

// --- CONFIGURATION ---
const MAIN_MENU = [
  { name: "Latest Jobs", type: "normal" },
  { name: "Walk-in Drives", type: "live" }, 
  { name: "TS Govt", type: "normal" },
  { name: "AP Govt", type: "normal" },
  { name: "Central", type: "normal" },
  { name: "Software", type: "normal" },
  { name: "Results", type: "normal" },
  { name: "Mock Tests", type: "premium" }, 
  { name: "Hall Tickets", type: "gold" }   
];

const CATEGORIES = [
  { name: "Walk-in Jobs", icon: "⚡", color: "bg-rose-600", tag: "URGENT" }, 
  { name: "IT / MNC", icon: "💻", color: "bg-indigo-600", tag: "NEW" },
  { name: "10th/Inter", icon: "🏫", color: "bg-blue-600", tag: "" },
  { name: "Diploma", icon: "🛠️", color: "bg-purple-600", tag: "" },
  { name: "Degree", icon: "🎓", color: "bg-emerald-600", tag: "" },
  { name: "B.Tech", icon: "🚀", color: "bg-orange-500", tag: "HOT" },
];

const MATERIALS_DB = [
  { id: 1, title: "TSPSC Group-2 Previous Papers (2016-24)", driveLink: "https://drive.google.com", locked: true },
  { id: 2, title: "SSC GD Constable Grand Test PDF", driveLink: "https://drive.google.com", locked: true },
  { id: 3, title: "Current Affairs 2025 Hand Written Notes", driveLink: "https://drive.google.com", locked: true },
];

const DAILY_QUIZ = {
  question: "ఈ రోజు కరెంట్ అఫైర్స్: 2024 లో భారతరత్న ఎవరికి వచ్చింది?",
  options: ["M.S. Swaminathan", "P.V. Sindhu", "Virat Kohli", "None"],
  correct: "M.S. Swaminathan"
};

// --- 🤖 MAYA BOT COMPONENT ---
const MayaBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{sender: 'bot' | 'user', text: string}[]>([]);
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  
  const [userProfile, setUserProfile] = useState({ name: '', state: '', district: '', edu: '', branch: '', goal: '' });
  const [step, setStep] = useState(0); 

  const speak = (text: string) => {
    if (isMuted) return;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'te-IN'; 
      utterance.rate = 1.0; 
      utterance.pitch = 1.1; 
      const voices = window.speechSynthesis.getVoices();
      const teVoice = voices.find(v => v.lang === 'te-IN' || v.name.includes('Telugu'));
      if (teVoice) utterance.voice = teVoice;
      window.speechSynthesis.speak(utterance);
    }
  };

  const processLogic = async (text: string) => {
    setIsThinking(true);
    let response = "";
    let nextStep = step;
    const t = text.toLowerCase();

    // GEMINI AI INTEGRATION
    try {
        if (API_KEY && !API_KEY.includes("YOUR")) {
            const genAI = new GoogleGenerativeAI(API_KEY);
            const model = genAI.getGenerativeModel({ model: "gemini-pro" });
            const prompt = `Act as Maya, a Telugu career guide. User said: "${text}". Context: Step ${step}. Previous data: ${JSON.stringify(userProfile)}. Reply in Telugu script only. Keep it short.`;
            const result = await model.generateContent(prompt);
            response = result.response.text();
            if(step < 6) nextStep = step + 1;
        } else {
            throw new Error("No API Key");
        }
    } catch (e) {
        // Fallback Manual Logic
        setTimeout(() => {
            if (t.includes('bayam') || t.includes('tension')) {
                response = `అయ్యో ${userProfile.name || 'నేస్తం'}, భయపడకు! నేనున్నాను కదా.`;
                setIsThinking(false);
                setMessages(prev => [...prev, { sender: 'bot', text: response }]);
                speak(response);
                return;
            }
            if (step === 0) { 
                setUserProfile(p => ({...p, name: text}));
                response = `హాయ్ ${text}! మీది ఆంధ్రా నా, తెలంగాణ నా?`;
                nextStep = 1;
            } else if (step === 1) { 
                setUserProfile(p => ({...p, state: text}));
                response = `ఓహో! ${text} లో ఏ జిల్లా మీది?`;
                nextStep = 2;
            } else if (step === 2) { 
                setUserProfile(p => ({...p, district: text}));
                response = `సూపర్! ప్రస్తుతం ఏం చదువుతున్నారు?`;
                nextStep = 3;
            } else if (step === 3) {
                setUserProfile(p => ({...p, edu: text}));
                response = `మంచిది. మీ ప్లాన్ ఏంటి? గవర్నమెంట్ జాబ్స్ కొట్టాలా, సాఫ్ట్‌వేర్ వైపు వెళ్తారా?`;
                nextStep = 4;
            } else {
                response = `మీ ప్రొఫైల్ కి సరిపోయే జాబ్స్ వెతుకుతున్నాను...`;
                nextStep = 5;
            }
            
            setIsThinking(false);
            setStep(nextStep);
            setMessages(prev => [...prev, { sender: 'bot', text: response }]);
            speak(response);
        }, 1000);
        return;
    }

    setIsThinking(false);
    setStep(nextStep);
    setMessages(prev => [...prev, { sender: 'bot', text: response }]);
    speak(response);
  };

  const handleSend = (text: string = input) => {
    if (!text.trim()) return;
    setMessages(prev => [...prev, { sender: 'user', text }]);
    setInput('');
    processLogic(text);
  };

  const toggleChat = () => {
    const newIsOpen = !isOpen;
    setIsOpen(newIsOpen);
    if (newIsOpen && messages.length === 0) {
      const intro = "నమస్కారం! నా పేరు మాయ. మీ పేరేంటి?";
      setMessages([{ sender: 'bot', text: intro }]);
      setTimeout(() => speak(intro), 600);
    }
  };

  return (
    <>
      <div onClick={toggleChat} className="fixed bottom-20 right-4 z-50 animate-bounce cursor-pointer group">
         <div className="w-14 h-14 bg-gradient-to-tr from-slate-900 to-slate-800 rounded-full flex items-center justify-center shadow-2xl border-4 border-white"><Bot className="w-7 h-7 text-white"/></div>
      </div>

      {isOpen && (
        <div className="fixed bottom-24 right-4 w-85 md:w-96 h-[500px] bg-white rounded-3xl shadow-2xl z-50 flex flex-col overflow-hidden border border-slate-200 animate-scale-up font-sans">
           <div className="bg-slate-900 p-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-3">
                 <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-md"><Sparkles className="w-5 h-5 text-rose-300"/></div>
                 <div><h3 className="font-black text-sm">Maya (AI Guide)</h3><p className="text-[10px] text-slate-300">Speaking Telugu...</p></div>
              </div>
              <button onClick={() => setIsOpen(false)}><X className="w-5 h-5"/></button>
           </div>
           <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f8fafc]">
              {messages.map((msg, i) => (
                 <div key={i} className={`flex ${msg.sender === 'bot' ? 'justify-start' : 'justify-end'}`}>
                    <div className={`max-w-[85%] p-3 rounded-2xl text-xs font-bold ${msg.sender === 'bot' ? 'bg-white text-slate-800 shadow' : 'bg-rose-600 text-white'}`}>{msg.text}</div>
                 </div>
              ))}
              {isThinking && <div className="text-[10px] text-slate-400 ml-2">Maya is thinking...</div>}
           </div>
           <div className="p-3 bg-white border-t border-slate-100 flex items-center gap-2">
              <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSend()} placeholder="Type here..." className="flex-1 bg-slate-50 rounded-xl px-4 py-3 text-xs outline-none font-bold text-slate-700"/>
              <button onClick={() => handleSend()} className="p-3 bg-slate-900 text-white rounded-xl"><Send className="w-4 h-4"/></button>
           </div>
        </div>
      )}
    </>
  );
};

// --- DRIVE LOCK MODAL ---
const DriveLockModal = ({ material, onClose }: { material: any, onClose: () => void }) => {
  const [step, setStep] = useState(1); 
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
      <div className="bg-white rounded-3xl w-full max-w-sm relative overflow-hidden shadow-2xl p-6 text-center">
         <button onClick={onClose} className="absolute top-4 right-4"><X className="w-5 h-5"/></button>
         {step === 1 ? (
            <>
               <h4 className="font-black text-slate-800 mb-4">{DAILY_QUIZ.question}</h4>
               {DAILY_QUIZ.options.map(opt => (
                  <button key={opt} onClick={() => setStep(2)} className="w-full text-left p-3 rounded-xl border border-slate-200 text-xs font-bold mb-2 hover:bg-slate-900 hover:text-white">{opt}</button>
               ))}
            </>
         ) : (
            <>
               <h4 className="font-black text-green-600 mb-2">Unlocked!</h4>
               <button onClick={() => window.open(material.driveLink)} className="bg-green-600 text-white px-6 py-2 rounded-xl font-bold text-xs">Open Drive</button>
            </>
         )}
      </div>
    </div>
  );
};

// --- MAIN PAGE ---
export default function HomePage() {
  // ✅ FIXED: activeTab is now declared here
  const [activeTab, setActiveTab] = useState('jobs'); 
  const [selectedMaterial, setSelectedMaterial] = useState<any>(null);
  
  // MOCK DATA (Will replace with API later)
  const posts = [
    { id: 1, title: "TCS Walk-in Drive", date: "Today", slug: "tcs" },
    { id: 2, title: "SSC MTS Notification", date: "Yesterday", slug: "ssc" },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-900 pb-20">
      {selectedMaterial && <DriveLockModal material={selectedMaterial} onClose={() => setSelectedMaterial(null)} />}
      <MayaBot /> 

      {/* HEADER */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200 shadow-sm p-4 flex justify-between items-center">
         <div className="font-black text-xl text-slate-900">STUDENT DIALUP</div>
         <Bell className="w-5 h-5 text-slate-600"/>
      </div>

      {/* BODY */}
      <div className="max-w-7xl mx-auto px-4 py-6">
         {/* Spotlight Hero */}
         <div className="bg-[#0f172a] rounded-3xl p-8 text-white shadow-2xl mb-8 relative overflow-hidden">
            <h2 className="text-3xl font-black mb-4">Unlock Your Future.</h2>
            <div className="bg-white p-2 rounded-2xl flex items-center">
               <Search className="w-5 h-5 text-slate-400 ml-3"/>
               <input type="text" placeholder="Search jobs..." className="flex-1 px-3 py-2 text-sm text-slate-800 outline-none font-bold"/>
               <button className="bg-slate-900 text-white px-6 py-2 rounded-xl font-bold text-xs flex gap-2 items-center">GO <ArrowUpRight className="w-3 h-3"/></button>
            </div>
         </div>

         {/* Categories */}
         <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-4 mb-4">
            {CATEGORIES.map((cat, i) => (
               <div key={i} className={`flex-shrink-0 w-24 h-24 ${cat.color} rounded-2xl flex flex-col items-center justify-center text-white shadow-lg`}>
                  <span className="text-2xl mb-1">{cat.icon}</span>
                  <span className="text-[10px] font-bold text-center">{cat.name}</span>
               </div>
            ))}
         </div>

         {/* Tabs */}
         <div className="flex gap-2 mb-4 overflow-x-auto">
            {['jobs', 'materials', 'tickets'].map(tab => (
               <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 rounded-lg text-xs font-bold capitalize ${activeTab === tab ? 'bg-slate-900 text-white' : 'bg-white border text-slate-500'}`}>{tab}</button>
            ))}
         </div>

         {/* Content */}
         <div className="space-y-4">
            {activeTab === 'jobs' && posts.map((post) => (
               <div key={post.id} className="bg-white rounded-2xl p-5 shadow border border-slate-100 flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-2xl">💼</div>
                  <div><h4 className="font-black text-sm">{post.title}</h4><p className="text-[10px] text-slate-500">{post.date}</p></div>
               </div>
            ))}
            {activeTab === 'materials' && MATERIALS_DB.map((mat) => (
               <div key={mat.id} onClick={() => setSelectedMaterial(mat)} className="bg-white rounded-2xl p-5 shadow border border-slate-100 flex items-center gap-4 cursor-pointer">
                  <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center"><Lock className="w-5 h-5 text-rose-500"/></div>
                  <div><h4 className="font-black text-sm">{mat.title}</h4><p className="text-[10px] text-slate-500">Tap to Unlock</p></div>
               </div>
            ))}
         </div>
      </div>
    </div>
  );
}
