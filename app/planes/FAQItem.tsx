'use client';

// Accordion item for /planes (Phase 2).
// Accessible disclosure: heading > button with aria-expanded/aria-controls.
// The answer is always in the HTML (crawlable) and only hidden while collapsed.
import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const id = useId();
  const answerId = `${id}-answer`;

  return (
    <div
      className={`w-full bg-[#161619] border ${isOpen ? 'border-[#CA1421]' : 'border-white/10'} rounded-2xl transition-all duration-300 group shadow-lg`}
    >
      <h3 className="m-0">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-controls={answerId}
          className="w-full cursor-pointer text-left p-6 flex justify-between items-center gap-4 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC400]"
        >
          <span className={`text-base md:text-lg font-bold uppercase tracking-tight transition-colors ${isOpen ? 'text-[#FFC400]' : 'text-white group-hover:text-[#FFC400]'} flex items-center gap-3`}>
            <span aria-hidden="true" className="text-[#CA1421] font-black text-xl">P.</span>
            {question}
          </span>
          <ChevronDown aria-hidden="true" className={`w-5 h-5 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180 text-[#FFC400]' : 'text-white/40 group-hover:text-white'}`} />
        </button>
      </h3>
      {/* Answer always in the DOM (crawlable); hidden while collapsed */}
      <div
        id={answerId}
        hidden={!isOpen}
        className="mx-6 mb-6 pt-4 border-t border-white/5 text-white/75 text-sm font-normal leading-relaxed"
      >
        {answer}
      </div>
    </div>
  );
}
