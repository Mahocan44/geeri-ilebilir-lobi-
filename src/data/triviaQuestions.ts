import { 
  TriviaQuestion, 
  TriviaCategory, 
  ALL_TRIVIA_QUESTIONS, 
  getRandomQuestions, 
  getCategoryBadgeColor,
  TRIVIA_CATEGORIES
} from './trivia';

export type { TriviaQuestion, TriviaCategory };
export { 
  ALL_TRIVIA_QUESTIONS as TRIVIA_QUESTIONS, 
  getRandomQuestions, 
  getCategoryBadgeColor,
  TRIVIA_CATEGORIES
};
export * from './trivia';
