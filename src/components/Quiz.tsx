import { useState, useMemo } from "react";
import type { Question } from "../types";
import { questions as allQuestions } from "../data/questions";

// تابع برای شافل کردن آرایه (Fisher-Yates)
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function Quiz() {
  // سوالات رو یک بار در ابتدای رندر شافل می‌کنیم
  const questions = useMemo(() => shuffleArray(allQuestions), []);

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  const handleAnswerClick = (isCorrect: boolean, index: number) => {
    if (isAnswered) return;

    setSelectedAnswer(index);
    setIsAnswered(true);

    if (isCorrect) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    const nextQuestion = currentQuestion + 1;

    if (nextQuestion < questions.length) {
      setCurrentQuestion(nextQuestion);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      setShowScore(true);
    }
  };

  const handleRestart = () => {
    window.location.reload();
  };

  const progress =
    ((currentQuestion + (isAnswered ? 1 : 0)) / questions.length) * 100;

  // ==================== صفحه نتیجه ====================
  if (showScore) {
    const percentage = Math.round((score / questions.length) * 100);
    let message = "";
    let emoji = "";

    if (percentage >= 90) {
      message = "عالی بودی! دانش فوق‌العاده‌ای داری 🔥";
      emoji = "🏆";
    } else if (percentage >= 70) {
      message = "خیلی خوب بود! آفرین 👏";
      emoji = "🎯";
    } else if (percentage >= 50) {
      message = "بد نبود، ولی می‌تونی بهتر باشی!";
      emoji = "💪";
    } else {
      message = "نیاز به تمرین بیشتر داری. دوباره تلاش کن!";
      emoji = "📚";
    }

    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="bg-slate-900 rounded-3xl shadow-2xl p-8 md:p-12 max-w-lg w-full text-center border border-slate-700">
          <div className="text-6xl mb-6">{emoji}</div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
            نتیجه نهایی
          </h1>
          <div className="text-6xl font-extrabold text-indigo-400 mb-2">
            {score} / {questions.length}
          </div>
          <p className="text-xl text-slate-400 mb-2">{percentage}٪</p>
          <p className="text-lg text-slate-300 mb-8">{message}</p>

          <button
            onClick={handleRestart}
            className="w-full py-4 px-8 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl text-lg transition-all duration-300 shadow-lg hover:shadow-indigo-500/25 hover:scale-[1.02] active:scale-[0.98]"
          >
            شروع دوباره 🔄
          </button>
        </div>
      </div>
    );
  }

  // ==================== صفحه سوال ====================
  const currentQ = questions[currentQuestion];

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-3xl shadow-2xl p-6 md:p-10 max-w-2xl w-full border border-slate-700">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2 text-slate-400 text-sm">
            <span>
              سوال {currentQuestion + 1} از {questions.length}
            </span>
            <span>امتیاز: {score}</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <div className="mb-8">
          <h2 className="text-xl md:text-2xl font-bold text-white leading-relaxed text-right">
            {currentQ.questionText}
          </h2>
        </div>

        {/* Answers */}
        <div className="space-y-3 mb-8">
          {currentQ.answerOptions.map((answer, index) => {
            let buttonClass =
              "w-full text-right py-4 px-6 rounded-2xl font-medium text-lg transition-all duration-300 border-2 ";

            if (!isAnswered) {
              buttonClass +=
                "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700 hover:border-slate-600 hover:scale-[1.02] active:scale-[0.98]";
            } else if (answer.isCorrect) {
              buttonClass +=
                "bg-emerald-900/50 border-emerald-500 text-emerald-300";
            } else if (selectedAnswer === index) {
              buttonClass += "bg-rose-900/50 border-rose-500 text-rose-300";
            } else {
              buttonClass += "bg-slate-800/50 border-slate-800 text-slate-500";
            }

            return (
              <button
                key={index}
                onClick={() => handleAnswerClick(answer.isCorrect, index)}
                disabled={isAnswered}
                className={buttonClass}
              >
                <span className="flex items-center justify-between">
                  <span>{answer.answerText}</span>
                  {isAnswered && answer.isCorrect && (
                    <span className="text-emerald-400 text-xl">✓</span>
                  )}
                  {isAnswered &&
                    selectedAnswer === index &&
                    !answer.isCorrect && (
                      <span className="text-rose-400 text-xl">✗</span>
                    )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Next Button */}
        {isAnswered && (
          <button
            onClick={handleNext}
            className="w-full py-4 px-8 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl text-lg transition-all duration-300 shadow-lg hover:shadow-indigo-500/25 hover:scale-[1.02] active:scale-[0.98] animate-fade-in"
          >
            {currentQuestion === questions.length - 1
              ? "مشاهده نتیجه 🏁"
              : "سوال بعدی ←"}
          </button>
        )}
      </div>
    </div>
  );
}