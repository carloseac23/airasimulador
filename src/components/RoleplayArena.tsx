import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Send, User, Bot, AlertTriangle, CheckCircle, Smile, Frown, Meh, Mic, PhoneOff, Activity, Volume2, VolumeX, Clock, CheckSquare, ChevronUp, ChevronDown, Lightbulb, MicOff } from 'lucide-react';
import { Scenario, ChatMessage } from '../types';
import EvaluationModal from './EvaluationModal';

interface Props {
  scenario: Scenario;
  onExit: () => void;
}

export default function RoleplayArena({ scenario, onExit }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [moodScore, setMoodScore] = useState(50); // 1-100
  const [timer, setTimer] = useState(0);
  
  const [isMuted, setIsMuted] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);
  
  // Zenarate Live Tracking Stats
  const [usedMandatoryWords, setUsedMandatoryWords] = useState<string[]>([]);
  const [usedForbiddenWords, setUsedForbiddenWords] = useState<string[]>([]);
  const [fillerWordsCount, setFillerWordsCount] = useState(0);
  
  // Help & Evaluation
  const [isGettingHint, setIsGettingHint] = useState(false);
  const [showEvaluation, setShowEvaluation] = useState(false);
  const [evalLoading, setEvalLoading] = useState(false);
  const [evalResult, setEvalResult] = useState<any>(null);

  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
    
    // Text-to-Speech for the latest model message
    if (messages.length > 0 && !isMuted) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.role === 'model' && !lastMsg.read) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(lastMsg.text);
        utterance.lang = 'es-ES'; // Spanish
        // Mark as read to avoid repeating
        lastMsg.read = true;
        window.speechSynthesis.speak(utterance);
      }
    }
  }, [messages, isMuted]);

  useEffect(() => {
    return () => window.speechSynthesis.cancel();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Init initial message
  useEffect(() => {
    if (messages.length === 0) {
      initiateConversation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Initialize Speech Recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'es-ES';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result: any) => result.transcript)
          .join('');
        setInput(transcript);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };
    }
  }, []);

  const initiateConversation = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: [],
          scenarioContext: scenario,
          latamPassCategory: scenario.latamPassCategory,
          mandatoryWords: scenario.mandatoryWords,
          forbiddenWords: scenario.forbiddenWords,
          currentMessage: `INICIAR_SIMULACION: Inicia la llamada como el cliente (${scenario.customerName}). El problema que tienes es: "${scenario.description}". El ejecutivo acaba de contestar la llamada. Inicia saludando, y cuéntale tu problema o motivo de llamada brevemente. Actúa muy natural y mantén tu personaje.`
        })
      });
      const data = await response.json();
      
      if (response.ok && data.reply) {
        setMessages([{ role: 'model', text: data.reply, read: false }]);
        setMoodScore(data.mood_score || 50);
      } else {
        setMessages([{ role: 'model', text: data.error || 'Error de conexión. Revisa que tu API Key de Gemini esté configurada en los ajustes.', read: false }]);
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages([{ role: 'model', text: 'Error de red. Asegúrate de tener conexión y la API Key configurada.', read: false }]);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setLoading(true);

    // Update Live Tracking Stats
    const lowerInput = userMessage.toLowerCase();
    
    const newMandatory = scenario.mandatoryWords.filter(w => lowerInput.includes(w.toLowerCase()));
    if (newMandatory.length > 0) {
      setUsedMandatoryWords(prev => Array.from(new Set([...prev, ...newMandatory])));
    }
    
    const newForbidden = scenario.forbiddenWords.filter(w => lowerInput.includes(w.toLowerCase()));
    if (newForbidden.length > 0) {
      setUsedForbiddenWords(prev => Array.from(new Set([...prev, ...newForbidden])));
    }

    const fillers = (lowerInput.match(/\b(eh|este|mmm|ah|bueno)\b/g) || []).length;
    if (fillers > 0) {
      setFillerWordsCount(prev => prev + fillers);
    }

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: messages,
          scenarioContext: scenario,
          latamPassCategory: scenario.latamPassCategory,
          mandatoryWords: scenario.mandatoryWords,
          forbiddenWords: scenario.forbiddenWords,
          currentMessage: userMessage
        })
      });

      const data = await response.json();
      
      if (data.reply) {
        setMessages(prev => [...prev, { role: 'model', text: data.reply, read: false }]);
        setMoodScore(data.mood_score || 50);
      } else {
        throw new Error('Invalid response');
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { role: 'model', text: '[System: Error de conexión.]' }]);
    } finally {
      setLoading(false);
    }
  };

  const toggleRecording = () => {
    if (!recognitionRef.current) return;
    
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      setInput('');
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const requestHint = async () => {
    if (isGettingHint || messages.length === 0) return;
    setIsGettingHint(true);
    try {
      const response = await fetch('/api/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history: messages, scenarioContext: scenario })
      });
      const data = await response.json();
      if (data.hint) {
        setInput(data.hint);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGettingHint(false);
    }
  };

  const handleEndCallAndEvaluate = async () => {
    setShowEvaluation(true);
    setEvalLoading(true);
    
    try {
      const response = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: messages,
          scenarioContext: scenario,
          stats: {
            fillerWordsCount,
            mandatoryHits: usedMandatoryWords.length,
            mandatoryTotal: scenario.mandatoryWords.length,
            forbiddenHits: usedForbiddenWords.length
          }
        })
      });
      const data = await response.json();
      setEvalResult(data);
    } catch (e) {
      console.error(e);
      setEvalResult({
        finalScore: 0,
        feedback: "Error al generar la evaluación.",
        strengths: [],
        improvements: []
      });
    } finally {
      setEvalLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans h-screen overflow-hidden">
      {showEvaluation && (
        <EvaluationModal 
          result={evalResult} 
          loading={evalLoading} 
          onClose={onExit} 
        />
      )}
      {/* 1. Top Navigation Bar (Navbar) */}
      <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-8 shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 flex flex-wrap gap-[2px]">
              <div className="w-[10px] h-[10px] bg-red-500 rounded-tl-full"></div>
              <div className="w-[10px] h-[10px] bg-blue-900 rounded-tr-full"></div>
              <div className="w-[10px] h-[10px] bg-blue-900 rounded-bl-full"></div>
              <div className="w-[10px] h-[10px] bg-red-500 rounded-br-full"></div>
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">SimuLearn</h1>
          </div>
          <span className="text-[10px] uppercase font-bold tracking-wider border border-purple-200 text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">
            L&D Simulator
          </span>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="text-right flex flex-col justify-center">
            <div className="text-sm font-bold text-gray-900 leading-tight">Carlos E. Araya</div>
            <div className="text-[10px] font-semibold text-red-600 uppercase tracking-wide flex items-center justify-end gap-1">
              <span className="w-2 h-2 bg-red-600 rounded-sm inline-block"></span>
              LATAM AIRLINES WORKSPACE
            </div>
          </div>
          <div className="w-9 h-9 rounded-full bg-indigo-950 text-white flex items-center justify-center font-bold text-sm">
            CA
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1500px] w-full mx-auto p-6 md:p-8 flex flex-col gap-6 h-[calc(100vh-64px)] overflow-hidden">
        
        {/* 2. Cabecera de la Llamada (Sub-header) */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={onExit} className="text-gray-500 hover:text-gray-900 transition p-2 rounded-full hover:bg-gray-100">
              <ArrowLeft size={20} />
            </button>
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-widest mb-0.5">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                SIMULACIÓN TELEFÓNICA ACTIVA
              </div>
              <h1 className="text-xl font-bold text-gray-900 leading-tight">{scenario.title}</h1>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-mono font-bold border border-gray-200">
              <Clock size={16} />
              {formatTime(timer)}
            </div>
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className={`w-10 h-10 rounded-lg border flex items-center justify-center transition bg-white ${
                isMuted 
                  ? 'border-gray-300 text-gray-400 hover:bg-gray-50' 
                  : 'border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
            <button onClick={handleEndCallAndEvaluate} className="flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 rounded-lg font-bold transition shadow-sm">
              <PhoneOff size={18} />
              Colgar y Evaluar
            </button>
          </div>
        </div>

        {/* 3. Cuerpo Principal (Main Grid) */}
        <div className="grid grid-cols-12 gap-6 flex-1 min-h-0 overflow-hidden">
          
          {/* Columna Izquierda (Ancho 3/12) */}
          <div className="col-span-3 flex flex-col gap-6 overflow-y-auto hide-scrollbar pb-4 pr-1">
            {/* Tarjeta 1 (Objetivos del Caso) */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h3 className="font-bold text-[#1b1464] flex items-center gap-2 mb-3 text-lg">
                <CheckSquare size={20} />
                Objetivos del Caso
              </h3>
              <p className="text-sm text-gray-500 mb-5 leading-relaxed">
                Mantén estas pautas presentes durante la llamada. El evaluador considerará tu manejo de cada una.
              </p>
              <ul className="space-y-4 text-sm text-gray-700">
                {scenario.learningObjectives.split('\n').filter(Boolean).map((obj, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#1b1464] mt-2 shrink-0"></div>
                    <span dangerouslySetInnerHTML={{__html: obj}}></span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tarjeta 2 (Pantalla en Vivo) */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-[#1b1464] flex items-center gap-2 text-lg">
                  <Activity size={20} />
                  Zenarate: Pantalla en Vivo
                </h3>
              </div>
              
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-[#1b1464] uppercase tracking-wider">Palabras Requeridas</span>
                  <span className="text-xs font-bold bg-indigo-50 text-[#1b1464] px-2 py-0.5 rounded-full border border-indigo-100">{usedMandatoryWords.length}/{scenario.mandatoryWords.length}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {scenario.mandatoryWords.map(w => {
                    const isUsed = usedMandatoryWords.includes(w);
                    return (
                      <span key={w} className={`text-xs px-3 py-1.5 rounded-full border font-medium flex items-center gap-2 shadow-sm transition-colors ${isUsed ? 'bg-indigo-50 border-indigo-200 text-[#1b1464]' : 'bg-white text-gray-600 border-slate-200'}`}>
                        <span className={`w-2 h-2 rounded-full border ${isUsed ? 'bg-emerald-500 border-emerald-500' : 'border-gray-400'}`}></span>
                        {w}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-rose-600 uppercase tracking-wider mb-3 flex items-center gap-2">
                  Palabras a Evitar
                  {usedForbiddenWords.length > 0 && (
                    <span className="bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full text-[10px]">{usedForbiddenWords.length} usadas</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {scenario.forbiddenWords.map(w => {
                    const isUsed = usedForbiddenWords.includes(w);
                    return (
                      <span key={w} className={`text-xs px-3 py-1.5 rounded-md border border-dashed font-medium transition-colors ${isUsed ? 'bg-rose-50 text-rose-700 border-rose-300' : 'bg-white text-gray-600 border-slate-200'}`}>
                        {w}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Tarjeta 3 (Historial Previo del Bot) */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between cursor-pointer">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <PhoneOff size={16} className="text-gray-500" />
                  Historial Previo del Bot
                </h3>
                <ChevronUp size={18} className="text-gray-500" />
              </div>
              <div className="p-4 h-64 overflow-y-auto text-xs font-mono leading-relaxed relative bg-white hide-scrollbar">
                <div className="space-y-4">
                  <div>
                    <span className="text-gray-400 font-bold">[Grabación IVR]</span>
                    <p className="text-gray-600 mt-1">Bienvenido a LATAM Airlines, esta llamada podría ser grabada, for english press six,</p>
                  </div>
                  <div>
                    <span className="text-gray-400 font-bold">[Grabación IVR]</span>
                    <p className="text-gray-600 mt-1">Con nuestro WhatsApp puedes gestionar tu viaje de forma más rápida, sin</p>
                  </div>
                  <div>
                    <span className="text-blue-600 font-bold">[BOT]</span>
                    <p className="text-gray-700 mt-1">Hola, soy el asistente virtual de Latam. ¿En una frase menciona en que puedo ayudar?</p>
                  </div>
                  <div>
                    <span className="text-rose-600 font-bold">[Cliente]</span>
                    <p className="text-gray-700 mt-1 bg-rose-50 p-1.5 rounded">Problemas con mis asientos</p>
                  </div>
                  <div>
                    <span className="text-blue-600 font-bold">[BOT]</span>
                    <p className="text-gray-700 mt-1">Estoy aquí para ayudarte. Por favor, indícame tu codigo de reserva.</p>
                  </div>
                  <div>
                    <span className="text-rose-600 font-bold">[Cliente]</span>
                    <p className="text-gray-700 mt-1 bg-rose-50 p-1.5 rounded">ok, es B de bueno, S de sapo, R de rosa, E de escuela, A de amor, R de rosa...</p>
                  </div>
                  <div>
                    <span className="text-blue-600 font-bold">[BOT]</span>
                    <p className="text-gray-700 mt-1">(Sonido de procesamiento). Claro, para poder comprar asientos por favor ingresa a la</p>
                  </div>
                  <div>
                    <span className="text-rose-600 font-bold">[Cliente]</span>
                    <p className="text-gray-700 mt-1 bg-rose-50 p-1.5 rounded">No quiero eso!, quiero mis asientos que ya pagué. Pásame con un agente humano por</p>
                  </div>
                  <div>
                    <span className="text-blue-600 font-bold">[BOT]</span>
                    <p className="text-gray-700 mt-1">Entiendo que prefieres hablar con un especialista. Te transferiré con un ejecutivo. Por</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Columna Central (Ancho 6/12) */}
          <div className="col-span-6 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
            {/* Cabecera del Chat */}
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Línea Telefónica Establecida (Audio Bidireccional)
              </div>
              <div className="text-xs font-mono text-gray-400">
                Agente ID: 3829-Christian
              </div>
            </div>

            {/* Área de mensajes */}
            <div className="flex-1 p-6 overflow-y-auto bg-slate-50 relative">
              <div className="space-y-6">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-gray-400 pt-20">
                    <Mic size={48} className="mb-4 opacity-20" />
                    <p className="text-sm">Conectando llamada...</p>
                  </div>
                ) : (
                  messages.map((msg, idx) => (
                    <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                      <span className="text-xs font-bold text-gray-400 mb-2 ml-1">
                        {msg.role === 'user' ? 'Tú (Ejecutivo)' : `${scenario.customerName} (Cliente)`}
                      </span>
                      <div className={`p-5 max-w-[85%] text-[15px] leading-relaxed shadow-sm ${
                        msg.role === 'user' 
                          ? 'bg-blue-50 border border-blue-100 text-[#1b1464] rounded-2xl rounded-tr-sm' 
                          : 'bg-white border border-slate-200 text-gray-700 rounded-2xl rounded-tl-sm'
                      }`}>
                        {msg.text}
                      </div>
                    </div>
                  ))
                )}
                {loading && (
                  <div className="flex flex-col items-start">
                    <span className="text-xs font-bold text-gray-400 mb-2 ml-1">
                      {scenario.customerName} (Cliente)
                    </span>
                    <div className="p-5 rounded-2xl rounded-tl-sm bg-white border border-slate-200 shadow-sm flex items-center gap-1.5">
                      <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                  </div>
                )}
                <div ref={endOfMessagesRef} />
              </div>
            </div>
            
            {/* Chat Input */}
            <div className="p-4 bg-white border-t border-gray-100 shrink-0">
              <form onSubmit={handleSend} className="relative flex items-center">
                <button
                  type="button"
                  onClick={toggleRecording}
                  className={`absolute left-2 w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isRecording ? 'bg-rose-100 text-rose-600 animate-pulse' : 'text-gray-400 hover:text-[#1b1464] hover:bg-slate-100'}`}
                >
                  {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
                </button>
                <input
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder={isRecording ? "Escuchando..." : "Escribe tu respuesta como si estuvieras hablando..."}
                  className="w-full bg-white border border-gray-300 rounded-full pl-12 pr-16 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition shadow-inner text-gray-900"
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="absolute right-2 w-10 h-10 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full flex items-center justify-center transition disabled:opacity-50"
                >
                  <Send size={18} className="translate-x-[-1px] translate-y-[1px]" />
                </button>
              </form>
            </div>
          </div>

          {/* Columna Derecha (Ancho 3/12) */}
          <div className="col-span-3 flex flex-col gap-6 overflow-y-auto hide-scrollbar pb-4 pl-1">
            {/* Tarjeta 1 (Estado del Interlocutor) */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <h3 className="font-bold text-gray-900 text-lg">Estado del Interlocutor</h3>
              </div>
              
              <div className="p-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 bg-slate-100 rounded-xl flex items-center justify-center relative overflow-hidden shrink-0">
                    {scenario.customerImageUrl ? (
                      <img src={scenario.customerImageUrl} alt={scenario.customerName} className="w-full h-full object-cover" />
                    ) : (
                      <User size={32} className="text-gray-400" />
                    )}
                     <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-rose-600 rounded-full flex items-center justify-center border-2 border-white text-white text-[10px] font-bold">
                       @
                     </div>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">{scenario.customerName} (Cliente)</h4>
                    <div className="text-xs font-bold text-rose-600 mt-1">Molesto / Frustrado</div>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 flex items-center justify-between mb-6">
                  <span className="text-xs text-gray-500">Categoría de Socio:</span>
                  <span className="text-xs font-bold flex items-center gap-2 text-gray-900">
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      scenario.latamPassCategory === 'Black Signature' ? 'bg-black' :
                      scenario.latamPassCategory === 'Black' ? 'bg-slate-800' :
                      scenario.latamPassCategory === 'Platinum' ? 'bg-slate-400' :
                      scenario.latamPassCategory === 'Gold Plus' ? 'bg-amber-500' :
                      scenario.latamPassCategory === 'Gold' ? 'bg-yellow-400' :
                      'bg-[#1b1464]'
                    }`}></span>
                    LATAM Pass {scenario.latamPassCategory}
                  </span>
                </div>

                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-gray-700">Nivel de Satisfacción (CSAT)</span>
                    <span className="text-xs font-bold text-gray-900">{moodScore}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div 
                      className="bg-rose-600 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${moodScore}%` }}
                    ></div>
                  </div>
                </div>

                <div className="bg-orange-50 border border-orange-100 rounded-xl p-5 relative mt-8">
                  <div className="absolute -top-3 left-4 bg-white px-3 py-1 text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 border border-orange-100 rounded-full shadow-sm">
                    <Smile size={12} className="text-orange-500" /> Mente del Cliente:
                  </div>
                  <p className="text-sm text-gray-700 italic leading-relaxed pt-2">
                    "Estoy muy molesto porque nos han separado y el sistema automático no sirve."
                  </p>
                </div>
              </div>
            </div>

            {/* Tarjeta 2 (Ayuda) */}
            <div className="bg-amber-50 rounded-2xl border border-amber-200 p-6 shadow-sm">
              <h3 className="font-bold text-amber-900 flex items-center gap-2 mb-3 text-lg">
                <Lightbulb size={20} className="text-amber-500 fill-amber-200" />
                ¿Necesitas ayuda?
              </h3>
              <p className="text-sm text-amber-800 mb-5 leading-relaxed">
                Pide una recomendación táctica y un borrador de respuesta al Tutor si te quedas atascado o el cliente está muy difícil.
              </p>
              <button 
                onClick={requestHint}
                disabled={isGettingHint || messages.length === 0}
                className="w-full bg-white border border-amber-300 text-amber-700 hover:bg-amber-100 py-3 rounded-xl text-sm font-bold transition shadow-sm disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isGettingHint ? <Activity size={16} className="animate-spin" /> : null}
                {isGettingHint ? 'Analizando...' : 'Solicitar Sugerencia'}
              </button>
            </div>
          </div>
        </div>
      </main>
      
      {/* Hide scrollbar styles */}
      <style dangerouslySetInnerHTML={{__html: `
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />
    </div>
  );
}
