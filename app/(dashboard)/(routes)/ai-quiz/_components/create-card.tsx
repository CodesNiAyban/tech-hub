"use client";
import { AlertDialogCancel } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
} from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import { BookOpen, CopyCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import * as z from "zod";
import { quizCreationSchema } from "../../teacher/courses/_components/_utils/form-validation";
import LoadingQuestions from "../../../../../components/loading-questions";

export const maxDuration = 60;

interface CreateQuizProps {
    topic?: string
}

export const CreateQuiz = ({ topic }: CreateQuizProps) => {
    const router = useRouter();
    const [showLoader, setShowLoader] = useState(false);
    const [finishedLoading, setFinishedLoading] = useState(false);
    const { mutate: getQuestions, isPending } = useMutation({
        mutationFn: async ({ amount, topic, type, level }: z.infer<typeof quizCreationSchema>) => {
            const response = await axios.post("/api/quiz/game", { amount, topic, type, level });
            if (response.status !== 200) {
                throw new Error("An error occurred, please try again later.");
            } else {
                toast.success("Quiz created successfully.");
            }
            return response.data;
        },
    });

    const createForm = useForm<z.infer<typeof quizCreationSchema>>({
        resolver: zodResolver(quizCreationSchema),
        defaultValues: {
            topic: topic || "",
            type: "mcq",
            amount: 3,
            level: "Easy",
        },
    });

    const onSubmit = async (data: z.infer<typeof quizCreationSchema>) => {
        setShowLoader(true);
        getQuestions(data, {
            onError: (error) => {
                setShowLoader(false);
                if (error instanceof AxiosError) {
                    if (error.response?.status === 500) {
                        toast.error("An error occurred, please try again later.");
                    }
                }
            },
            onSuccess: ({ gameId }: { gameId: string }) => {
                setFinishedLoading(true);
                setTimeout(() => {
                    if (createForm.getValues("type") === "mcq") {
                        router.push(`quiz/play/mcq/${gameId}`);
                    } else if (createForm.getValues("type") === "open_ended") {
                        router.push(`quiz/play/open-ended/${gameId}`);
                    }
                }, 2000);
            },
        });
    };

    createForm.watch();

    if (showLoader) {
        return <LoadingQuestions finished={finishedLoading} />;
    }

    return (
        <div>
            <CardHeader>
                <CardTitle className="text-2xl font-bold">Create a quiz</CardTitle>
                <CardDescription>
                    Choose a format, topic and difficulty.
                </CardDescription>
                <div className="flex justify-between">
                    <Button
                        variant={
                            createForm.getValues("type") === "mcq" ? "default" : "secondary"
                        }
                        className="w-1/2 px-1 text-xs sm:text-sm rounded-none rounded-l-lg"
                        onClick={() => {
                            createForm.setValue("type", "mcq");
                        }}
                        type="button"
                    >
                        <CopyCheck className="w-4 h-4 mr-2" /> Multiple Choice
                    </Button>
                    <Separator orientation="vertical" />
                    <Button
                        variant={
                            createForm.getValues("type") === "open_ended"
                                ? "default"
                                : "secondary"
                        }
                        className="w-1/2 px-1 text-xs sm:text-sm rounded-none rounded-r-lg"
                        onClick={() => createForm.setValue("type", "open_ended")}
                        type="button"
                    >
                        <BookOpen className="w-4 h-4 mr-2" /> Open Ended
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <Form {...createForm}>
                    <form onSubmit={createForm.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={createForm.control}
                            name="topic"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Topic</FormLabel>
                                    <FormControl>
                                        <Input placeholder="e.g. SQL joins" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={createForm.control}
                            name="amount"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Questions (1 to 10)</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="How many questions?"
                                            type="number"
                                            {...field}
                                            onChange={(e) => {
                                                createForm.setValue("amount", parseInt(e.target.value));
                                            }}
                                            min={1}
                                            max={10}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={createForm.control}
                            name="level"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Level</FormLabel>
                                    <FormControl>
                                        <Select
                                            onValueChange={field.onChange}
                                            defaultValue={field.value}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a level" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Easy">Easy</SelectItem>
                                                <SelectItem value="Medium">Medium</SelectItem>
                                                <SelectItem value="Hard">Hard</SelectItem>
                                                <SelectItem value="HARDCORE">Expert</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="flex justify-between">
                            <AlertDialogCancel asChild>
                                <Button variant="outline" type="button">
                                    Cancel
                                </Button>
                            </AlertDialogCancel>
                            <Button disabled={isPending} type="submit" className="justify-end">
                                Generate quiz
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent >
        </div>
    );
}
