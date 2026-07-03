export interface Scenario {
  id: string;
  title: string;
  customerName: string;
  customerImageUrl?: string;
  description: string;
  learningObjectives: string;
  latamPassCategory: string;
  mandatoryWords: string[];
  forbiddenWords: string[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  read?: boolean;
}

export interface ChatResponse {
  reply: string;
  mood_score: number;
}
