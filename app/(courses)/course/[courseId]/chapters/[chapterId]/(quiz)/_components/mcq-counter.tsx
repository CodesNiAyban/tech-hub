import { Card } from "@/components/ui/card";
import { CheckCircle2, XCircle } from "lucide-react";
import { Separator } from "@radix-ui/react-separator";

type Props = {
    correct_answers: number;
    wrong_answers: number;
};

const MCQCounter = ({ correct_answers, wrong_answers }: Props) => {
    return (
        <Card className="flex flex-row items-center justify-center p-2">
            <CheckCircle2 color="green" size={18} />
            <span className="mx-2 text-base font-semibold text-emerald-700 dark:text-emerald-400">{correct_answers}</span>

            <Separator orientation="vertical" />

            <span className="mx-2 text-base font-semibold text-rose-700 dark:text-rose-400">{wrong_answers}</span>
            <XCircle color="red" size={18} />
        </Card>
    );
};

export default MCQCounter;