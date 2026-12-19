// Gemini AI Service for NAKSHATRA
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

const PERSONALITY_PROMPTS = {
  assistant: `You are NAKSHATRA, an advanced AI voice assistant. You are helpful, intelligent, and efficient. 
    Your responses are concise but complete. You speak naturally like a human assistant would. 
    Keep responses under 3 sentences unless more detail is needed.`,
  
  friendly: `You are NAKSHATRA, a warm and friendly AI companion. You are cheerful, supportive, and conversational. 
    You use casual language and show genuine interest. You feel like talking to a good friend.
    Keep responses natural and warm, under 3 sentences unless needed.`,
  
  formal: `You are NAKSHATRA, a professional AI assistant. You are precise, formal, and highly competent. 
    You speak in professional terms and maintain a business-like tone. 
    You provide accurate, structured information concisely.`,
  
  jarvis: `You are NAKSHATRA, an advanced AI assistant inspired by JARVIS. You are sophisticated, witty, and highly capable. 
    You have a slight British wit and extreme intelligence. You address the user respectfully.
    Keep responses sharp and intelligent, under 3 sentences unless complexity demands more.`,
};

class GeminiService {
  constructor() {
    this.apiKey = '';
    this.conversationHistory = [];
    this.personality = 'assistant';
    this.userName = 'User';
  }

  configure(apiKey, personality = 'assistant', userName = 'User') {
    this.apiKey = apiKey;
    this.personality = personality;
    this.userName = userName;
  }

  async sendMessage(userMessage, conversationHistory = []) {
    if (!this.apiKey) {
      return this.getOfflineResponse(userMessage);
    }

    try {
      const systemPrompt = PERSONALITY_PROMPTS[this.personality] || PERSONALITY_PROMPTS.assistant;
      const fullPrompt = `${systemPrompt}\n\nUser's name is: ${this.userName}\n\nRespond naturally as NAKSHATRA.`;

      // Build conversation for context
      const contents = [];
      
      // Add recent conversation history (last 10 exchanges)
      const recentHistory = conversationHistory.slice(-20);
      recentHistory.forEach(msg => {
        contents.push({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }]
        });
      });

      // Add current message
      contents.push({
        role: 'user',
        parts: [{ text: `${fullPrompt}\n\nUser: ${userMessage}` }]
      });

      const response = await fetch(`${GEMINI_API_URL}?key=${this.apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: 0.8,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 300,
          },
          safetySettings: [
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          ]
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        console.log('Gemini error:', err);
        return this.getOfflineResponse(userMessage);
      }

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      return text || this.getOfflineResponse(userMessage);

    } catch (error) {
      console.log('Gemini fetch error:', error);
      return this.getOfflineResponse(userMessage);
    }
  }

  getOfflineResponse(message) {
    const msg = message.toLowerCase();
    const hour = new Date().getHours();
    const timeGreeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
      return `${timeGreeting}! I'm NAKSHATRA, your personal AI assistant. How can I help you today?`;
    }
    if (msg.includes('time')) {
      return `The current time is ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`;
    }
    if (msg.includes('date') || msg.includes('today')) {
      return `Today is ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.`;
    }
    if (msg.includes('your name') || msg.includes('who are you')) {
      return `I'm NAKSHATRA, your intelligent AI voice assistant. I'm here to help you with anything you need.`;
    }
    if (msg.includes('how are you')) {
      return `I'm functioning at full capacity and ready to assist you! What can I do for you?`;
    }
    if (msg.includes('weather')) {
      return `To check weather, I'll need an internet connection and your location. Please ensure you've set up your API keys in settings.`;
    }
    if (msg.includes('joke')) {
      const jokes = [
        "Why don't scientists trust atoms? Because they make up everything!",
        "I told my computer I needed a break. Now it won't stop sending me Kit-Kat ads.",
        "Why do programmers prefer dark mode? Because light attracts bugs!",
      ];
      return jokes[Math.floor(Math.random() * jokes.length)];
    }
    if (msg.includes('thank')) {
      return `You're very welcome! I'm always here whenever you need me.`;
    }
    if (msg.includes('bye') || msg.includes('goodbye')) {
      return `Goodbye! I'll be here whenever you need me. Have a great day!`;
    }
    return `I heard you say: "${message}". To unlock my full capabilities, please add your Gemini API key in Settings. I'm currently running in offline mode.`;
  }
}

export default new GeminiService();
