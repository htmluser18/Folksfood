import React, { useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Cafe } from '../types';

interface BudgetAssistantProps {
  cafes: Cafe[];
  onApplyBudgetFilter: (budget: number) => void;
  currentBudget: number;
}

export default function BudgetAssistant({ 
  cafes, 
  onApplyBudgetFilter, 
  currentBudget 
}: BudgetAssistantProps) {
  const [inputText, setInputText] = useState('');
  const [parsedBudget, setParsedBudget] = useState<number>(currentBudget || 200);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  // Suggestions for students
  const suggestions = [
    "My budget is ₹100",
    "Under ₹150",
    "Suggest cafes below 250",
    "Hangout under ₹300"
  ];

  // Parse numbers from the text input
  const parseBudgetFromText = (text: string) => {
    const match = text.match(/\d+/);
    if (match) {
      const val = parseInt(match[0], 10);
      if (val > 0) {
        return val;
      }
    }
    return null;
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    setInputText(text);
    const parsed = parseBudgetFromText(text);
    if (parsed) {
      setParsedBudget(parsed);
      setFeedbackMsg(`Detected Budget: ₹${parsed}`);
    } else if (text.trim() === '') {
      setFeedbackMsg('');
    } else {
      setFeedbackMsg('Enter a number or e.g. "budget is ₹150"');
    }
  };

  const handleApply = (budgetVal?: number) => {
    const target = budgetVal || parsedBudget;
    onApplyBudgetFilter(target);
  };

  const handleSuggestionClick = (sug: string) => {
    setInputText(sug);
    const parsed = parseBudgetFromText(sug);
    if (parsed) {
      setParsedBudget(parsed);
      setFeedbackMsg(`Detected Budget: ₹${parsed}`);
      onApplyBudgetFilter(parsed);
    }
  };

  // Find cafes within the budget
  const affordableCafes = cafes.filter(cafe => cafe.avg_budget <= parsedBudget);
  const bestRatedAffordable = [...affordableCafes]
    .sort((a, b) => parseFloat(String(b.rating_average)) - parseFloat(String(a.rating_average)))
    .slice(0, 2);

  // Compute stats
  const avgSpending = affordableCafes.length > 0
    ? Math.round(affordableCafes.reduce((sum, c) => sum + c.avg_budget, 0) / affordableCafes.length)
    : 0;

  return (
    <div className="bg-gradient-to-br from-yellow-50 to-amber-100/50 rounded-2xl p-5 border border-amber-200/60 shadow-sm">
      <div className="flex items-center space-x-2 mb-3">
        <div className="p-1.5 bg-accent rounded-lg text-amber-900">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-gray-900 text-sm">Student Budget Assistant</h3>
          <p className="text-[11px] text-gray-500">Ask Budgey to find the best options in your wallet limit</p>
        </div>
      </div>

      {/* Input Form */}
      <div className="space-y-3">
        <div className="relative">
          <input
            type="text"
            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 pr-10 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary shadow-sm"
            placeholder='Type e.g., "My budget is ₹150"'
            value={inputText}
            onChange={handleTextChange}
          />
          <button
            onClick={() => handleApply()}
            className="absolute right-2 top-2 p-1.5 bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors"
            title="Apply Budget Filter"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {feedbackMsg && (
          <p className="text-[11px] font-semibold text-primary">{feedbackMsg}</p>
        )}

        {/* Suggestion tags */}
        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((sug, idx) => (
            <button
              key={idx}
              onClick={() => handleSuggestionClick(sug)}
              className="text-[10px] bg-white hover:bg-amber-100 text-gray-700 px-2 py-1 rounded-full border border-gray-200 transition-colors"
            >
              {sug}
            </button>
          ))}
        </div>

        {/* Interactive Slider */}
        <div className="pt-2">
          <div className="flex justify-between items-center text-xs font-semibold text-gray-700 mb-1">
            <span>Limit Slider:</span>
            <span className="text-primary font-bold">₹{parsedBudget}</span>
          </div>
          <input
            type="range"
            min="50"
            max="600"
            step="10"
            className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
            value={parsedBudget}
            onChange={(e) => {
              const val = parseInt(e.target.value, 10);
              setParsedBudget(val);
              setInputText(`Budget limit: ₹${val}`);
              setFeedbackMsg('');
              onApplyBudgetFilter(val);
            }}
          />
          <div className="flex justify-between text-[9px] text-gray-400 mt-1">
            <span>₹50</span>
            <span>₹300</span>
            <span>₹600</span>
          </div>
        </div>

        {/* Dynamic Analysis Card */}
        {affordableCafes.length > 0 ? (
          <div className="bg-white/80 backdrop-blur rounded-xl p-3 border border-amber-100 mt-3 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-500">Places within budget:</span>
              <span className="font-bold text-gray-800">{affordableCafes.length} places</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-500">Estimated spending:</span>
              <span className="font-bold text-green-700 font-semibold">~ ₹{avgSpending} / person</span>
            </div>

            {bestRatedAffordable.length > 0 && (
              <div className="border-t border-gray-100 pt-2 mt-2">
                <span className="text-[10px] uppercase tracking-wider font-bold text-amber-800">Best Rated Affordable:</span>
                <div className="space-y-1.5 mt-1">
                  {bestRatedAffordable.map((cafe) => (
                    <div key={cafe.id} className="flex justify-between items-center text-[11px]">
                      <span className="text-gray-700 font-semibold truncate max-w-[140px]">{cafe.name}</span>
                      <div className="flex items-center space-x-1.5">
                        <span className="text-[10px] text-gray-500">₹{cafe.avg_budget}</span>
                        <span className="bg-green-500 text-white text-[9px] px-1 py-0.2 rounded font-bold">★ {cafe.rating_average}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white/80 backdrop-blur rounded-xl p-3 border border-red-100 text-center text-xs text-red-500 mt-3 font-semibold">
            No places found under ₹{parsedBudget}. Try sliding to a higher budget limit!
          </div>
        )}
      </div>
    </div>
  );
}
