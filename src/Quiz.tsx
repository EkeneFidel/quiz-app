import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { MOCK_QUESTIONS } from './data';
import type { Question } from './types';

const TIME_PER_QUESTION = 10;

const QuizGame: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [gameStarted, setGameStarted] = useState(true); 
  const [quizEnded, setQuizEnded] = useState(false);
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [timer, setTimer] = useState(TIME_PER_QUESTION)
  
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

  if (quizEnded) {
    return (
      <div className={containerClasses}>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Quiz Complete!</h2>
        <p className="text-2xl my-6">
          Your Score: <strong className="font-bold text-3xl text-blue-600">{score} / {questions.length}</strong>
        </p>
      </div>
    );
  }

  if (!gameStarted) {
     return <div className={containerClasses}>Start Screen</div>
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

export default QuizGame;