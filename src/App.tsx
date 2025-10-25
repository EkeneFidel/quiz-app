// src/App.tsx
import React from 'react';
import QuizGame from './Quiz';

const App: React.FC = () => {
  return (
    <div className="App bg-linear-to-br from-gray-50 to-gray-200 min-h-screen py-12 px-4 antialiased">
      <QuizGame />
    </div>
  );
};

export default App;