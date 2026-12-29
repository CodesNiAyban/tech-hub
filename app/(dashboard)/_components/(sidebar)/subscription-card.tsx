import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export const SubscriptionCard = () => {
    return (
        <Card x-chunk="dashboard-02-chunk-0">
            <CardHeader className="p-2 pt-0 md:p-4">
                <CardTitle className="text-base">Upgrade to Pro</CardTitle>
                <CardDescription>
                    Publish your own courses and access every lesson.
                </CardDescription>
            </CardHeader>
            <CardContent className="p-2 pt-0 md:p-4 md:pt-0">
                <Button size="sm" className="w-full" asChild>
                    <Link href="/pricing">
                        Upgrade
                    </Link>
                </Button>
            </CardContent>
        </Card>
    );
}