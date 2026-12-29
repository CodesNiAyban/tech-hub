"use client";
import { useCallback, useEffect, useState } from "react";
import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { differenceInSeconds } from "date-fns";
import Link from "next/link";
import { BarChart, ChevronRight, Loader2, Timer } from "lucide-react";
import { cn, formatTimeDelta } from "@/lib/utils";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { z } from "zod";
import { ChapterQuiz, Game, Question } from "@prisma/client";
import { Button, buttonVariants } from "@/components/ui/button";
import { checkAnswerSchema, endGameSchema } from "@/app/(dashboard)/(routes)/teacher/courses/_components/_utils/form-validation";
import toast from "react-hot-toast";
import MCQCounter from "./mcq-counter";

type Props = {
    game: ChapterQuiz & { questions: Pick<Question, "id" | "options" | "question">[] };
    chapterId: string;
    courseId: string;
};

const MCQ = ({ game, chapterId, courseId }: Props) => {
    const [questionIndex, setQuestionIndex] = useState(0);
    const [hasEnded, setHasEnded] = useState(false);
    const [stats, setStats] = useState({
        correct_answers: 0,
        wrong_answers: 0,
    });
    const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
    const [now, setNow] = useState(game.createdAt);

    const currentQuestion = game.questions[questionIndex];

    let options: string[] = [];
    try {
        options = JSON.parse(currentQuestion.options as string);
    } catch (e) {
        console.error("Failed to parse options:", e);
    }

    const { mutate: checkAnswer, isPending: isChecking } = useMutation({
        mutationFn: async () => {
            const payload: z.infer<typeof checkAnswerSchema> = {
                questionId: currentQuestion.id,
                userInput: options[selectedChoice as number],
            };
            const response = await axios.post(`/api/courses/${courseId}/chapters/${chapterId}/quiz/check-answer`, payload);
            return response.data;
        },
    });

    const { mutate: endGame } = useMutation({
        mutationFn: async () => {
            const payload: z.infer<typeof endGameSchema> = {
                gameId: game.id,
            };
            const response = await axios.put(`/api/courses/${courseId}/chapters/${chapterId}/quiz/game`, payload);
            return response.data;
        },
    });


    useEffect(() => {
        const interval = setInterval(() => {
            if (!hasEnded) {
                setNow(new Date());
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [hasEnded]);

    const handleNext = useCallback(() => {
        if (isChecking || selectedChoice === null) return; // Ensure a choice is selected

        checkAnswer(undefined, {
            onSuccess: ({ isCorrect }) => {
                if (isCorrect) {
                    setStats((stats) => ({
                        ...stats,
                        correct_answers: stats.correct_answers + 1,
                    }));
                    toast.success("Correct");
                } else {
                    setStats((stats) => ({
                        ...stats,
                        wrong_answers: stats.wrong_answers + 1,
                    }));
                    toast.error("Incorrect");
                }
                if (questionIndex === game.questions.length - 1) {
                    setHasEnded(true);
                    endGame();
                    return;
                }
                setSelectedChoice(null); // Reset the selected choice before moving to next question
                setQuestionIndex((questionIndex) => questionIndex + 1);
            },
            onError: (error) => {
                console.error("Error checking answer:", error);
                toast.error("An error occurred while checking the answer.");
            },
        });
    }, [isChecking, selectedChoice, checkAnswer, questionIndex, game.questions.length, endGame]);

    useEffect(() => {
        setSelectedChoice(null); // Reset the selected choice whenever the question index changes
    }, [questionIndex]);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            const key = event.key;

            if (key === "1") {
                setSelectedChoice(0);
            } else if (key === "2") {
                setSelectedChoice(1);
            } else if (key === "3") {
                setSelectedChoice(2);
            } else if (key === "4") {
                setSelectedChoice(3);
            } else if (key === "Enter") {
                handleNext();
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [handleNext]);

    if (hasEnded) {
        return (
            <div className="flex  items-center justify-center min-h-[75dvh]">
                <Card className="flex flex-col items-center justify-center p-10">

                    <div className="px-4 py-2 mt-2 font-semibold text-white bg-emerald-700 rounded-md whitespace-nowrap">
                        You Completed in{" "}
                        {formatTimeDelta(differenceInSeconds(now, game.createdAt))}
                    </div>
                    <Link
                        href={`/course/${courseId}/chapters/${chapterId}/quiz/statistics/${game.id}`}
                        className={cn(buttonVariants({ size: "lg" }), "mt-2")}
                    >
                        View Statistics
                        <BarChart className="w-4 h-4 ml-2" />
                    </Link>

                </Card>
            </div>

        );
    }


    return (
        <div className="mx-auto max-w-3xl px-4 py-6 sm:px-8 sm:py-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                    <h1 className="break-words text-2xl font-semibold">{game.topic}</h1>
                    <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                        {game.level === "HARDCORE" ? "Expert" : game.level}
                        <Timer size={16} className="ml-2" />
                        {formatTimeDelta(differenceInSeconds(now, game.createdAt))}
                    </div>
                </div>
                <MCQCounter
                    correct_answers={stats.correct_answers}
                    wrong_answers={stats.wrong_answers}
                />
            </div>
            <Card className="w-full mt-4">
                <CardHeader className="gap-2">
                    <CardDescription>Question {questionIndex + 1} of {game.questions.length}</CardDescription>
                    <CardTitle className="break-words text-xl leading-snug">{currentQuestion?.question}</CardTitle>
                </CardHeader>
            </Card>
            <div className="flex flex-col items-center justify-center w-full mt-4">
                {options.map((option, index) => {
                    return (
                        <Button
                            key={`${option}-${index}`}
                            variant={selectedChoice === index ? "default" : "outline"}
                            aria-pressed={selectedChoice === index}
                            className="mb-3 h-auto w-full justify-start whitespace-normal py-3 text-left font-medium"
                            onClick={() => setSelectedChoice(index)}
                        >
                            <div className="flex items-center justify-start">
                                <div className="mr-3 grid size-8 shrink-0 place-items-center rounded-lg border border-current/20">
                                    {index + 1}
                                </div>
                                <div className="text-start [overflow-wrap:anywhere]">{option}</div>
                            </div>
                        </Button>
                    );
                })}
                <Button
                    variant="default"
                    className="mt-2 self-end px-6"
                    size="lg"
                    disabled={isChecking || hasEnded || selectedChoice === null} // Ensure a choice is selected
                    onClick={handleNext}
                >
                    {isChecking && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Next <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
            </div>
        </div>
    );
};

export default MCQ;
