import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { MOCK_QUESTIONS } from './data';
import type { Question, ScoreEntry } from './types';

const TIME_PER_QUESTION = 10;
const LEADERBOARD_KEY = 'quizHighScores';
const MAX_LEADERBOARD_ENTRIES = 5;

const loadHighScores = (): ScoreEntry[] => {
  try {
    const data = localStorage.getItem(LEADERBOARD_KEY);
    return data ? (JSON.parse(data) as ScoreEntry[]) : [];
  } catch (error) {
    console.error('Failed to load high scores:', error);
    return [];
  }
};

const saveHighScores = (scores: ScoreEntry[]) => {
  try {
    const sortedScores = scores
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_LEADERBOARD_ENTRIES);
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(sortedScores));
  } catch (error) {
    console.error('Failed to save high scores:', error);
  }
};

const QuizGame: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [gameStarted, setGameStarted] = useState(false); 
  const [quizEnded, setQuizEnded] = useState(false);
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [timer, setTimer] = useState(TIME_PER_QUESTION)
  const [highScores, setHighScores] = useState<ScoreEntry[]>(loadHighScores);
  
  const currentQuestion = useMemo(() => questions[currentQuestionIndex], [questions, currentQuestionIndex]);

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      setError(null);
      try {
        await new Promise(resolve => setTimeout(resolve, 500));
        if (!MOCK_QUESTIONS || MOCK_QUESTIONS.length === 0) {
          throw new Error('No questions found.');
        }
        setQuestions(MOCK_QUESTIONS);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  useEffect(() => {
    if (!gameStarted || quizEnded || isAnswered) {
      return;
    }

    if (timer === 0) {
      handleAnswerSelect(null); 
      return;
    }

    const intervalId = setInterval(() => {
      setTimer(prev => prev - 1);
    }, 1000);

    return () => clearInterval(intervalId);
  }, [gameStarted, quizEnded, isAnswered, timer]);

  const handleStartGame = () => {
    setGameStarted(true);
    setQuizEnded(false);
    setCurrentQuestionIndex(0);
    setScore(0);
    setTimer(TIME_PER_QUESTION);
    setIsAnswered(false);
    setSelectedAnswer(null);
    setFeedback(null);
  };

  const handleSubmitScore = (name: string) => {
    const newEntry: ScoreEntry = {
      id: Date.now().toString(),
      name: name || 'Anonymous',
      score: score,
      date: Date.now(),
    };
    
    const updatedScores = [...highScores, newEntry];
    saveHighScores(updatedScores);
    setHighScores(loadHighScores());
  };

  const handleAnswerSelect = useCallback((answer: string | null) => {
    if (isAnswered) return;
    setIsAnswered(true);
    setSelectedAnswer(answer);
    
    const isCorrect = answer === currentQuestion?.answer;

    if (isCorrect) {
      setScore(prev => prev + 1);
      setFeedback('Correct!');
    }else if (answer === null) {
      setFeedback(`Time's up! The correct answer was: ${currentQuestion?.answer}`);
    }
     else {
      setFeedback(`Incorrect. The correct answer was: ${currentQuestion?.answer}`);
    }
  }, [isAnswered, currentQuestion]);

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setTimer(TIME_PER_QUESTION);
      setIsAnswered(false);
      setSelectedAnswer(null);
      setFeedback(null);
    } else {
      setQuizEnded(true);
    }
  };

  const containerClasses = "max-w-2xl mx-auto my-12 p-6 sm:p-8 bg-white rounded-lg shadow-xl text-center";

  if (loading) {
    return <div className={`${containerClasses} text-lg font-semibold`}>Loading Questions...</div>;
  }

  if (error) {
    return <div className={`${containerClasses} text-lg font-semibold text-red-600`}>Error: {error}</div>;
  }

  

  if (!gameStarted) {
    return (
      <div className={containerClasses}>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Welcome to the Quiz!</h1>
        <p className="text-lg text-gray-700 mb-6">You will have {TIME_PER_QUESTION} seconds per question.</p>
        <button
          onClick={handleStartGame}
          className="text-xl font-bold px-10 py-3 rounded-lg cursor-pointer bg-blue-600 text-white transition-all duration-200 hover:bg-blue-700"
        >
          Start Game
        </button>
        <Leaderboard scores={highScores} />
      </div>
    );
  }

  if (quizEnded) {
    return (
      <EndScreen
        score={score}
        totalQuestions={questions.length}
        onRestart={handleStartGame}
        onSubmitScore={handleSubmitScore}
        highScores={highScores}
      />
    );
  }

  if (!currentQuestion) {
    return <div className={`${containerClasses} text-lg font-semibold text-red-600`}>Error: Could not load the current question.</div>;
  }

  return (
    <div className={containerClasses}>
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200 text-lg">
        <div className="text-gray-700">Score: <strong className="font-bold text-blue-600">{score}</strong></div>
        <div className="text-gray-700">Time: <strong className="font-bold text-red-600">{timer}s</strong></div>
      </div>
      
      <div className="w-full h-2 bg-gray-200 rounded-full mb-6 overflow-hidden">
        <div 
          className="h-full bg-blue-500 transition-all duration-300" 
          style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      <h2 className="text-2xl font-semibold text-gray-800 mb-8 min-h-[60px] flex items-center justify-center">
        {currentQuestion.question}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {currentQuestion.options.map(option => {
          const isSelected = selectedAnswer === option;
          const isCorrect = currentQuestion.answer === option;
          
          let optionClass = "w-full p-4 text-left text-lg bg-white border-2 border-gray-300 rounded-lg cursor-pointer transition-all duration-200 hover:bg-gray-100 hover:border-blue-400";
          
          if (isAnswered) {
            optionClass += " opacity-70 cursor-not-allowed";
            if (isCorrect) {
              optionClass = "w-full p-4 text-left text-lg rounded-lg transition-all duration-200 bg-green-500 border-2 border-green-600 text-white font-bold";
            } else if (isSelected) {
              optionClass = "w-full p-4 text-left text-lg rounded-lg transition-all duration-200 bg-red-500 border-2 border-red-600 text-white font-bold";
            }
          }

          return (
            <button
              key={option}
              className={optionClass}
              onClick={() => handleAnswerSelect(option)}
              disabled={isAnswered}
            >
              {option}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className={`text-xl font-bold mb-4 ${feedback.includes('Correct') ? 'text-green-600' : 'text-red-600'}`}>
            {feedback}
          </p>
          <button
            onClick={handleNextQuestion}
            className="text-lg px-8 py-3 border-none rounded-lg cursor-pointer bg-purple-600 text-white transition-all duration-200 hover:bg-purple-700"
          >
            {currentQuestionIndex < questions.length - 1 ? 'Next Question ➡️' : 'View Results 🏆'}
          </button>
        </div>
      )}
    </div>
  );
};

interface EndScreenProps {
  score: number;
  totalQuestions: number;
  onRestart: () => void;
  onSubmitScore: (name: string) => void;
  highScores: ScoreEntry[];
}

const EndScreen: React.FC<EndScreenProps> = ({ score, totalQuestions, onRestart, onSubmitScore,highScores }) => {
  const [name, setName] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmitScore(name);
    setSubmitted(true);
  };

  return (
    <div className="max-w-2xl mx-auto my-12 p-8 bg-white rounded-lg shadow-xl text-center">
      <h2 className="text-3xl font-bold text-gray-900 mb-4">Quiz Complete!</h2>
      <p className="text-2xl my-6">
        Your Score: <strong className="font-bold text-3xl text-blue-600">{score} / {totalQuestions}</strong>
      </p>

      {!submitted ? (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={15}
            aria-label="Enter your name for the leaderboard"
            className="grow p-3 border border-gray-300 rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="text-lg font-semibold px-6 py-3 border-none rounded-lg cursor-pointer bg-green-600 text-white transition-all duration-200 hover:bg-green-700 disabled:bg-gray-400"
            disabled={!name.trim()}
          >
            Save Score
          </button>
        </form>
      ) : (
        <p className="text-lg text-green-700 mb-4">Score saved!</p>
      )}

      {submitted && (
        <p className="text-lg text-green-700 mb-4">Score saved! See you on the leaderboard!</p>
      )}

      <button
        onClick={onRestart}
        className="text-xl font-bold px-10 py-3 border-none rounded-lg cursor-pointer bg-blue-600 text-white transition-all duration-200 hover:bg-blue-700 mt-4"
      >
        Play Again
      </button>
      <Leaderboard scores={highScores} />

    </div>
  );
};

const Leaderboard: React.FC<{ scores: ScoreEntry[] }> = ({ scores }) => (
  <div className="mt-10 text-left">
    <h3 className="text-center text-2xl font-bold text-gray-800 border-b border-gray-200 pb-3 mb-4">🥇 High Scores</h3>
    {scores.length === 0 ? (
      <p className="text-center text-gray-600">No scores yet. Be the first!</p>
    ) : (
      <ol className="list-none p-0">
        {scores.map((entry, index) => (
          <li
            key={entry.id}
            className={`flex justify-between items-center p-3 text-lg rounded-md ${index % 2 === 0 ? 'bg-gray-50' : ''} ${index === 0 ? 'font-bold text-orange-600' : ''}`}
          >
            <span>{index + 1}. {entry.name}</span>
            <strong>{entry.score}</strong>
          </li>
        ))}
      </ol>
    )}
  </div>
);

export default QuizGame;