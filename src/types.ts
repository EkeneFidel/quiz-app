export interface Question {
  id: string;
  question: string;
  options: string[];
  answer: string;
}

export interface ScoreEntry {
  id: string;
  name: string;
  score: number;
  date: number;
}
