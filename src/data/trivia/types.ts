export type TriviaCategory = 
  | 'Genel Kültür' 
  | 'Tarih' 
  | 'Coğrafya' 
  | 'Bilim & Doğa' 
  | 'Sanat & Edebiyat' 
  | 'Spor' 
  | 'Müzik & Sinema' 
  | 'Teknoloji & Yazılım' 
  | 'Mitoloji & Felsefe' 
  | 'Göz & Erişilebilirlik';

export interface TriviaQuestion {
  id: string;
  category: TriviaCategory;
  question: string;
  options: [string, string, string, string]; // 4 choices: A, B, C, D
  correctIndex: number; // 0: A, 1: B, 2: C, 3: D
  explanation?: string;
}
