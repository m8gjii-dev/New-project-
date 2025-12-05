import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { Message } from '../types';
import { NIKO_SYSTEM_INSTRUCTION, MODEL_TEXT, MODEL_AUDIO } from '../constants';
import { createPcmBlob, decodeAudioData, base64ToUint8Array } from '../utils/audio';

const NikoAssistant: React.FC = () => {
  // Mode: 'text' or 'voice'
  const [mode, setMode] = useState<'text' | 'voice'>('text');
  
  // Text Chat State
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'model', text: 'مرحباً! أنا نيكو، مساعدك الذكي. كيف يمكنني مساعدتك اليوم؟', timestamp: new Date() }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Voice Chat State
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [isLiveConnecting, setIsLiveConnecting] = useState(false);
  const [isTalking, setIsTalking] = useState(false); // Visualizer state
  
  // Live API Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const inputContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  // --- Text Chat Logic ---

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: inputText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const chat = ai.chats.create({
        model: MODEL_TEXT,
        config: { systemInstruction: NIKO_SYSTEM_INSTRUCTION }
      });

      // Construct history for context
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      // In a real app we'd pass history to chat.create, but here we just send the new message 
      // with a fresh chat instance for simplicity, or manage history state properly.
      // For this demo, let's just send the last message with the system instruction.
      
      const result = await chat.sendMessage({ message: userMsg.text });
      
      const modelMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: result.text || 'عذراً، لم أستطع الرد.',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: 'حدث خطأ في الاتصال، يرجى المحاولة مرة أخرى.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  // --- Voice (Live API) Logic ---

  const stopLiveSession = useCallback(() => {
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }
    if (processorRef.current) {
        processorRef.current.disconnect();
        processorRef.current = null;
    }
    if (inputContextRef.current) {
        inputContextRef.current.close();
        inputContextRef.current = null;
    }
    if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
    }
    sourcesRef.current.clear();
    setIsLiveConnected(false);
    setIsTalking(false);
    nextStartTimeRef.current = 0;
  }, []);

  const startLiveSession = async () => {
    if (!process.env.API_KEY) {
      alert("API Key missing");
      return;
    }

    setIsLiveConnecting(true);

    try {
        // Setup Audio Contexts
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        audioContextRef.current = new AudioContextClass({ sampleRate: 24000 });
        inputContextRef.current = new AudioContextClass({ sampleRate: 16000 });
        
        // Connect to Gemini Live
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        // Setup Input Stream
        streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
        const source = inputContextRef.current.createMediaStreamSource(streamRef.current);
        processorRef.current = inputContextRef.current.createScriptProcessor(4096, 1, 1);
        
        source.connect(processorRef.current);
        processorRef.current.connect(inputContextRef.current.destination);

        const sessionPromise = ai.live.connect({
            model: MODEL_AUDIO,
            config: {
                responseModalities: [Modality.AUDIO],
                systemInstruction: NIKO_SYSTEM_INSTRUCTION,
                speechConfig: {
                    voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
                }
            },
            callbacks: {
                onopen: () => {
                    console.log("Live Session Open");
                    setIsLiveConnected(true);
                    setIsLiveConnecting(false);

                    // Send audio chunks
                    if (processorRef.current) {
                        processorRef.current.onaudioprocess = (e) => {
                            const inputData = e.inputBuffer.getChannelData(0);
                            const pcmBlob = createPcmBlob(inputData);
                            sessionPromise.then(session => {
                                session.sendRealtimeInput({ media: pcmBlob });
                            });
                        };
                    }
                },
                onmessage: async (msg: LiveServerMessage) => {
                    const base64Audio = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                    if (base64Audio && audioContextRef.current) {
                        setIsTalking(true);
                        
                        // Handle timing
                        nextStartTimeRef.current = Math.max(
                            nextStartTimeRef.current,
                            audioContextRef.current.currentTime
                        );

                        const audioBuffer = await decodeAudioData(
                            base64ToUint8Array(base64Audio),
                            audioContextRef.current,
                            24000,
                            1
                        );

                        const source = audioContextRef.current.createBufferSource();
                        source.buffer = audioBuffer;
                        source.connect(audioContextRef.current.destination);
                        
                        source.onended = () => {
                            sourcesRef.current.delete(source);
                            if (sourcesRef.current.size === 0) {
                                setIsTalking(false);
                            }
                        };

                        source.start(nextStartTimeRef.current);
                        nextStartTimeRef.current += audioBuffer.duration;
                        sourcesRef.current.add(source);
                    }
                },
                onclose: () => {
                    console.log("Live Session Closed");
                    stopLiveSession();
                },
                onerror: (err) => {
                    console.error("Live Session Error", err);
                    stopLiveSession();
                }
            }
        });

    } catch (err) {
        console.error("Failed to connect", err);
        setIsLiveConnecting(false);
        stopLiveSession();
        alert("فشل الاتصال بالميكروفون أو الخادم.");
    }
  };

  useEffect(() => {
    return () => {
        stopLiveSession();
    };
  }, [stopLiveSession]);

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-4 flex justify-between items-center text-white">
        <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-white/20 backdrop-blur-md border border-white/30 ${isTalking ? 'animate-pulse' : ''}`}>
                <i className="fas fa-robot text-xl"></i>
            </div>
            <div>
                <h3 className="font-bold text-lg">المساعد نيكو</h3>
                <span className="text-xs text-blue-100 flex items-center gap-1">
                    <span className={`w-2 h-2 rounded-full ${isLiveConnected ? 'bg-green-400' : 'bg-gray-400'}`}></span>
                    {isLiveConnected ? 'متصل (صوت)' : 'متصل'}
                </span>
            </div>
        </div>
        <div className="bg-black/20 p-1 rounded-lg flex text-xs">
            <button 
                onClick={() => { if(isLiveConnected) stopLiveSession(); setMode('text'); }}
                className={`px-3 py-1.5 rounded-md transition-all ${mode === 'text' ? 'bg-white text-blue-600 shadow-sm' : 'text-white hover:bg-white/10'}`}
            >
                <i className="fas fa-comment-alt ml-1"></i> محادثة
            </button>
            <button 
                onClick={() => setMode('voice')}
                className={`px-3 py-1.5 rounded-md transition-all ${mode === 'voice' ? 'bg-white text-blue-600 shadow-sm' : 'text-white hover:bg-white/10'}`}
            >
                <i className="fas fa-microphone ml-1"></i> صوت مباشر
            </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 bg-slate-50 relative overflow-hidden flex flex-col">
        
        {/* TEXT MODE */}
        {mode === 'text' && (
            <>
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}>
                            <div className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-sm ${msg.role === 'user' ? 'bg-white text-gray-800 border border-gray-100' : 'bg-blue-600 text-white'}`}>
                                <p className="leading-relaxed">{msg.text}</p>
                                <span className={`text-[10px] block mt-1 ${msg.role === 'user' ? 'text-gray-400' : 'text-blue-200'}`}>
                                    {msg.timestamp.toLocaleTimeString('ar-EG', {hour: '2-digit', minute:'2-digit'})}
                                </span>
                            </div>
                        </div>
                    ))}
                    {isTyping && (
                        <div className="flex justify-end">
                            <div className="bg-blue-600 rounded-2xl rounded-tr-none px-4 py-3 shadow-sm flex gap-1">
                                <span className="w-2 h-2 bg-white/60 rounded-full animate-bounce"></span>
                                <span className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></span>
                                <span className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
                <div className="p-4 bg-white border-t border-gray-200">
                    <form 
                        onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                        className="flex gap-2"
                    >
                        <input
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder="تحدث مع نيكو..."
                            className="flex-1 border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                        />
                        <button 
                            type="submit"
                            disabled={!inputText.trim() || isTyping}
                            className="bg-blue-600 text-white w-12 h-12 rounded-xl flex items-center justify-center hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <i className="fas fa-paper-plane text-lg transform rotate-180"></i>
                        </button>
                    </form>
                </div>
            </>
        )}

        {/* VOICE MODE */}
        {mode === 'voice' && (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                {!isLiveConnected ? (
                    <div className="space-y-6">
                        <div className="w-32 h-32 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <i className="fas fa-headset text-6xl text-blue-600"></i>
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800">محادثة صوتية مباشرة</h2>
                            <p className="text-gray-500 mt-2">تحدث مع نيكو بشكل طبيعي وسريع</p>
                        </div>
                        <button
                            onClick={startLiveSession}
                            disabled={isLiveConnecting}
                            className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold text-lg shadow-lg shadow-blue-600/30 hover:bg-blue-700 transform hover:scale-105 transition-all flex items-center justify-center gap-2 mx-auto"
                        >
                            {isLiveConnecting ? (
                                <>
                                    <i className="fas fa-spinner fa-spin"></i> جاري الاتصال...
                                </>
                            ) : (
                                <>
                                    <i className="fas fa-microphone"></i> ابدأ المحادثة
                                </>
                            )}
                        </button>
                    </div>
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center">
                        {/* Visualizer */}
                        <div className="relative w-48 h-48 flex items-center justify-center mb-8">
                             {/* Outer pulsing rings */}
                            <div className={`absolute inset-0 rounded-full border-4 border-blue-200 ${isTalking ? 'animate-ping' : ''}`}></div>
                            <div className={`absolute inset-4 rounded-full border-4 border-blue-300 ${isTalking ? 'animate-pulse' : ''}`}></div>
                            
                            {/* Core */}
                            <div className="w-32 h-32 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-full flex items-center justify-center shadow-2xl relative z-10">
                                <i className={`fas fa-microphone text-4xl text-white ${isTalking ? 'animate-bounce' : ''}`}></i>
                            </div>
                        </div>

                        <h3 className="text-xl font-bold text-gray-800 mb-2">نيكو يستمع...</h3>
                        <p className="text-gray-500 mb-8">يمكنك التحدث الآن</p>

                        <button
                            onClick={stopLiveSession}
                            className="bg-red-500 text-white px-6 py-2 rounded-full font-bold shadow-md hover:bg-red-600 transition-colors"
                        >
                            <i className="fas fa-phone-slash ml-2"></i> إنهاء المكالمة
                        </button>
                    </div>
                )}
            </div>
        )}
      </div>
    </div>
  );
};

export default NikoAssistant;
