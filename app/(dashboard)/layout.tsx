import { ConfettiProvider } from "@/components/providers/confetti-provider";
import { ToastProvider } from "@/components/providers/toaster-provider";
import { siteConfig } from "@/config/site";
import { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import DashboardNavBar from "./_components/(navbar)/navbar";
import { SideBar } from "./_components/(sidebar)/sidebar";
import { auth } from "@clerk/nextjs/server";

export const metadata: Metadata = {
    description: siteConfig.description
};

const DashboardLayout = async ({
    children
}: {
    children: React.ReactNode;
}) => {
    const { userId } = await auth();
    if (!userId) return children;

    return (
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
        >
            <div className="grid h-dvh w-full grid-cols-[minmax(0,1fr)] md:grid-cols-[212px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)]">
                <SideBar />
                <div className="flex min-h-0 min-w-0 flex-col">
                    <DashboardNavBar />
                    <main className="flex-1 overflow-y-auto px-4 py-6 sm:p-7 lg:p-9">
                        <ConfettiProvider />
                        <ToastProvider />
                        <div className="mx-auto w-full max-w-[1340px]">{children}</div>
                    </main>
                </div>
            </div>
        </ThemeProvider>
    )
}

export default DashboardLayout;


