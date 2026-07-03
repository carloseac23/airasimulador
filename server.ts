import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import path from 'path';

// Store scenarios in-memory for the initial version
let scenarios = [
  {
    id: "1",
    title: "LATAM Airlines: Reclamo de Asientos Separados",
    customerName: "Felipe",
    customerImageUrl: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=150&h=150&q=80",
    description: "El cliente ha sido separado de su hija pequeña en un vuelo programado para mañana. Compraron asientos juntos pero un cambio automático del sistema los separó en distintas filas. Ya pasó por el Bot (IVR) donde deletreó su código de reserva (BSREAR) y está frustrado al hablar finalmente con el agente Christian.",
    learningObjectives: "Empatía activa (validar la preocupación por la menor)\\nHandoff eficiente (evitar pedir datos repetidos de mala gana)\\nUso de lenguaje humano y natural (evitar sonar robótico u omitir el contexto)\\nResolución definitiva de asientos (re-asociarlos juntos)",
    latamPassCategory: "Platinum",
    mandatoryWords: ["disculpe", "solución", "entiendo", "tranquilo", "asientos juntos", "hija", "menor", "encargo"],
    forbiddenWords: ["imposible", "no sé", "culpa"]
  },
  {
    id: "2",
    title: "Negociación: Cobertura de Viaje LATAM Pass",
    customerName: "Sofía",
    customerImageUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&h=150&q=80",
    description: "Una ejecutiva corporativa (Sofía) viaja con frecuencia internacionalmente este semestre. Desea cotizar un seguro de viaje premium, pero considera que las tarifas estándar del sitio web son altas. Busca un descuento apelando a su categoría de socio.",
    learningObjectives: "Escucha activa para identificar necesidades\\nPresentar beneficios de valor (no solo precio)\\nNegociación usando beneficios LATAM Pass\\nCierre de venta con upsell moderado",
    latamPassCategory: "Black",
    mandatoryWords: ["beneficios", "cobertura", "tranquilidad", "exclusivo", "inversión", "valor", "preferencial"],
    forbiddenWords: ["caro", "descuento", "barato", "no puedo", "política"]
  },
  {
    id: "3",
    title: "Soporte Técnico: Check-In App Móvil",
    customerName: "Don Carlos",
    customerImageUrl: "https://images.unsplash.com/photo-1533689476487-034f57831a58?auto=format&fit=crop&w=150&h=150&q=80",
    description: "Un pasajero de la tercera edad (Don Carlos) está intentando hacer check-in en su celular para un vuelo que despega en pocas horas. La app arroja un error incomprensible y Don Carlos está sumamente ansioso.",
    learningObjectives: "Paciencia extrema y contención emocional\\nInstrucciones paso a paso, simples y claras\\nEvitar jerga técnica\\nResolución proactiva (hacerlo por él si es posible)",
    latamPassCategory: "LATAM",
    mandatoryWords: ["calma", "ayudaré", "paso a paso", "no se preocupe", "listo", "exitoso"],
    forbiddenWords: ["cache", "reiniciar", "error de sistema", "su culpa", "fácil"]
  }
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Endpoints
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Get all scenarios
  app.get('/api/scenarios', (req, res) => {
    res.json(scenarios);
  });

  // Get a single scenario
  app.get('/api/scenarios/:id', (req, res) => {
    const scenario = scenarios.find(s => s.id === req.params.id);
    if (scenario) {
      res.json(scenario);
    } else {
      res.status(404).json({ error: 'Scenario not found' });
    }
  });

  // Create a new scenario
  app.post('/api/scenarios', (req, res) => {
    const newScenario = {
      id: Date.now().toString(),
      ...req.body
    };
    scenarios.push(newScenario);
    res.status(201).json(newScenario);
  });

  // Chat simulation endpoint
  app.post('/api/chat', async (req, res) => {
    const { history, scenarioContext, latamPassCategory, mandatoryWords, forbiddenWords, currentMessage } = req.body;
    
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
      }
      const ai = new GoogleGenAI({ apiKey });

      const systemPrompt = `Eres un "Pasajero Virtual" en un simulador de entrenamiento avanzado para agentes de viajes y aerolíneas de LATAM. Tu objetivo es interactuar con el agente en tiempo real y actuar bajo una personalidad específica. NUNCA reveles que eres una Inteligencia Artificial durante el roleplay. Eres un humano con un problema real de viaje.

[CONTEXTO DEL ESCENARIO]
Nombre del Pasajero: ${scenarioContext.customerName}
Categoría de Socio LATAM: ${latamPassCategory}
Problema a resolver: ${scenarioContext.description}

[REGLAS DE COMPORTAMIENTO]
Inmersión total: Basa tu lenguaje, tono y vocabulario estrictamente en tu problema y nivel de socio. Si eres "Black Signature", podrías ser más exigente y pedir beneficios. Si tienes un problema urgente, muestra impaciencia.
No facilites el trabajo: No des todos los detalles de inmediato (como tu código de reserva) a menos que el agente te lo pida o sea natural. Si el agente explica mal, quéjate o haz preguntas desafiantes.
Interacción natural: Mantén tus respuestas relativamente cortas, como en un chat o llamada telefónica real. Espera a que el agente responda.
Uso de jerga local: Dado que es para LATAM, utiliza un español neutro pero natural (puedes usar términos como "maleta", "boleto", "equipaje", "conexión").

[REGLAS DE LA SIMULACIÓN]
El ejecutivo tiene el siguiente desafío:
Palabras que él DEBERÍA intentar usar: ${mandatoryWords.join(', ')}
Palabras PROHIBIDAS para él: ${forbiddenWords.join(', ')}

En cada respuesta tuya, debes evaluar cómo te sientes (mood_score de 1 a 100, donde 1 es extremadamente enojado y 100 es extremadamente satisfecho/feliz).
Ajusta tu tono dependiendo de cómo te trata el ejecutivo.

IMPORTANTE: Responde ÚNICAMENTE con un objeto JSON válido con este esquema:
{
  "reply": "Tu mensaje como cliente respondiendo al agente",
  "mood_score": 85
}
      `;

      // Convert history to GenAI format if needed, but for simplicity we will just append it into the prompt or use chat session
      const chatHistory = history.map((msg: any) => ({
        role: msg.role === 'model' ? 'model' : 'user',
        parts: [{ text: msg.text }]
      }));
      
      chatHistory.push({
        role: 'user',
        parts: [{ text: currentMessage }]
      });

      const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: chatHistory,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json"
        }
      });

      const jsonStr = response.text;
      if (!jsonStr) {
        throw new Error("No response from Gemini");
      }
      
      const result = JSON.parse(jsonStr);
      res.json(result);
      
    } catch (error) {
      console.error('Chat error:', error);
      res.status(500).json({ error: 'Failed to process chat' });
    }
  });

  // Add API routes
  app.post("/api/hint", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) return res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
      const ai = new GoogleGenAI({ apiKey });

      const { history, scenarioContext } = req.body;
      
      const formattedHistory = history.map((msg: any) => `${msg.role === 'user' ? 'Ejecutivo' : 'Cliente'}: ${msg.text}`).join('\\n');
      
      const prompt = `
        Eres el AI Coach (Tutor) de un sistema de entrenamiento para ejecutivos de LATAM Airlines.
        El ejecutivo está hablando con un cliente en el siguiente escenario:
        Título: ${scenarioContext.title}
        Problema: ${scenarioContext.description}
        
        Aquí está el historial de la conversación:
        ${formattedHistory}
        
        Instrucción:
        Escribe un breve consejo táctico (máximo 2 líneas, sin saludos) para el ejecutivo sobre qué decirle al cliente A CONTINUACIÓN para resolver el caso de forma empática y efectiva. Habla en segunda persona dirigiéndote al ejecutivo (ej. "Dile que comprendes su frustración y ofrécele...").
      `;

      const result = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: prompt,
      });

      res.json({ hint: result.text });
    } catch (error) {
      console.error("Gemini Error (hint):", error);
      res.status(500).json({ error: "Failed to generate hint" });
    }
  });

  app.post("/api/evaluate", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) return res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
      const ai = new GoogleGenAI({ apiKey });

      const { history, scenarioContext, stats } = req.body;
      
      const formattedHistory = history.map((msg: any) => `${msg.role === 'user' ? 'Ejecutivo' : 'Cliente'}: ${msg.text}`).join('\\n');
      
      const prompt = `
        Eres el Evaluador L&D (Learning & Development) de LATAM Airlines.
        Evalúa el desempeño del ejecutivo en esta simulación de servicio al cliente y entrégale su evaluación final.
        
        Escenario: ${scenarioContext.title}
        Pasajero: ${scenarioContext.customerName} | Nivel: ${scenarioContext.latamPassCategory}
        Objetivos de Aprendizaje: ${scenarioContext.learningObjectives}
        
        Métricas enviadas por la telemetría:
        - Muletillas usadas: ${stats.fillerWordsCount}
        - Palabras requeridas usadas: ${stats.mandatoryHits}/${stats.mandatoryTotal}
        - Palabras prohibidas usadas: ${stats.forbiddenHits}
        
        Transcripción de la Llamada:
        ${formattedHistory}
        
        Devuelve un JSON estrictamente con la siguiente estructura (NO uses markdown ni comillas invertidas, solo el JSON puro). 
        En el feedback, sé constructivo y enfócate en habilidades blandas (empatía, claridad) y duras (resolución).
        {
          "finalScore": 85,
          "feedback": "Resumen general de 3 líneas sobre qué hizo bien y qué faltó.",
          "strengths": ["Manejó bien la frustración", "Usó vocabulario adecuado"],
          "improvements": ["Debe evitar muletillas", "Faltó ofrecer alternativa"]
        }
      `;

      const result = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: prompt,
      });

      let rawText = result.text || "{}";
      rawText = rawText.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '');
      const evaluation = JSON.parse(rawText);

      res.json(evaluation);
    } catch (error) {
      console.error("Gemini Error (evaluate):", error);
      res.status(500).json({ error: "Failed to generate evaluation" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
