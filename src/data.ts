import type { Question } from './types';

export const MOCK_QUESTIONS: Question[] = [
  {
    id: 'q1',
    question: 'What is the longest river in Nigeria?',
    options: ['River Benue', 'River Niger', 'River Kaduna', 'River Osun'],
    answer: 'River Niger',
  },
  {
    id: 'q2',
    question: "Which Nigerian city's slogan is 'Centre of Excellence'?",
    options: ['Abuja', 'Kano', 'Port Harcourt', 'Lagos'],
    answer: 'Lagos',
  },
  {
    id: 'q3',
    question: 'What is the official currency of Nigeria?',
    options: ['Cedi', 'Naira', 'Rand', 'Dollar'],
    answer: 'Naira',
  },
  {
    id: 'q4',
    question: "Choose the antonym (opposite) of the word 'ancient'.",
    options: ['Old', 'Modern', 'Past', 'Aged'],
    answer: 'Modern',
  },
  {
    id: 'q5',
    question: 'As of 2024, who is the current President of Nigeria?',
    options: [
      'Goodluck Jonathan',
      'Muhammadu Buhari',
      'Bola Ahmed Tinubu',
      'Olusegun Obasanjo',
    ],
    answer: 'Bola Ahmed Tinubu',
  },
  {
    id: 'q6',
    question: "What is the plural form of 'analysis'?",
    options: ['Analysum', 'Analyses', 'Analysises', 'Analysi'],
    answer: 'Analyses',
  },
  {
    id: 'q7',
    question: 'What is the highest point in Nigeria?',
    options: ['Zuma Rock', 'Olumo Rock', 'Chappal Waddi', 'Idanre Hills'],
    answer: 'Chappal Waddi',
  },
  {
    id: 'q8',
    question: "Identify the figure of speech in: 'He is as strong as an ox.'",
    options: ['Metaphor', 'Simile', 'Personification', 'Hyperbole'],
    answer: 'Simile',
  },
  {
    id: 'q9',
    question: 'How many geopolitical zones are in Nigeria?',
    options: ['4', '8', '6', '12'],
    answer: '6',
  },
];
