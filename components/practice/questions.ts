import sql from "@/app/demo/sample.json";

export type Question = { question: string; answer: string; options: string[] };
export type Quiz = { title: string; questions: Question[] };

function entry(question: string, options: string[], correct: number): Question {
  return { question, options, answer: options[correct] };
}

export const presets = [
  {
    title: "JavaScript basics",
    questions: [
      entry("Which keyword declares a variable that cannot be reassigned?", ["var", "const", "let", "static"], 1),
      entry("What does [2, 5, 9].map(n => n * 2) return?", ["[4, 10, 18]", "32", "[2, 5, 9]", "undefined"], 0),
      entry("Which operator checks equality without converting types?", ["=", "==", "!=", "==="], 3),
    ],
  },
  {
    title: "Python essentials",
    questions: [
      entry("What is the value of len('hello')?", ["4", "6", "5", "0"], 2),
      entry("Which Python type stores key-value pairs?", ["tuple", "dict", "list", "set"], 1),
      entry("What does list(range(2, 5)) return?", ["[2, 3, 4]", "[2, 3, 4, 5]", "[3, 4, 5]", "[2, 5]"], 0),
    ],
  },
  {
    title: "React hooks",
    questions: [
      entry("Which hook stores state that can trigger a render?", ["useRef", "useEffect", "useState", "useMemo"], 2),
      entry("Which hook synchronizes a component with an external system after rendering?", ["useEffect", "useState", "useId", "useContext"], 0),
      entry("Which hook holds a mutable value without triggering a render when it changes?", ["useReducer", "useRef", "useMemo", "useCallback"], 1),
    ],
  },
  { title: "SQL fundamentals", questions: sql },
];
