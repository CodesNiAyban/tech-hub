import React from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Award, Trophy } from "lucide-react";
type Props = { accuracy: number };

const ResultsCard = ({ accuracy }: Props) => {
    return (
        <Card className="md:col-span-7">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-7">
                <CardTitle className="text-2xl font-bold">Results</CardTitle>
                <Award />
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center h-3/5">
                <Trophy className="mb-2 text-amber-700 dark:text-amber-300" size={44} />
                <p className="text-2xl font-semibold">{accuracy > 75 ? "Impressive!" : accuracy > 25 ? "Good job!" : "Keep practicing"}</p>
                <p className="mt-1 text-sm text-muted-foreground">{accuracy}% accuracy</p>
            </CardContent>
        </Card>
    );
};

export default ResultsCard;