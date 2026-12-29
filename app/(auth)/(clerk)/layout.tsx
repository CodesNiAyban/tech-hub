import { Logo } from "@/components/logo";
import { siteConfig } from "@/config/site";
import { checkRole } from "@/lib/role";
import { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { redirect } from "next/navigation";

//TODO: Improve page, add more contents, add animations
export const metadata: Metadata = {
    description: siteConfig.description
};

const MarketingLayout = ({
    children
}: {
    children: React.ReactNode;
}) => {
    return (
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
        >
            <main className="flex min-h-dvh w-full flex-col items-center justify-center gap-6 px-4 py-10">
                <Logo />
                {children}
            </main>
        </ThemeProvider>
    )
}

export default MarketingLayout;


