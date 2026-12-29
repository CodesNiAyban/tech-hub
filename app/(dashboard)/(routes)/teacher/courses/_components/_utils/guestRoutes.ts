import { CreditCard, Sparkles, Compass, Home, Mail, Settings } from "lucide-react";

export const guestRoutes = [
    {
        icon: Home,
        label: "Dashboard",
        href: "/home",
    },
    {
        icon: Compass,
        label: "Browse",
        href: "/",
    },
    {
        icon: Sparkles,
        label: "AI Quiz",
        href: "/ai-quiz",
    },
    {
        icon: CreditCard,
        label: "Pricing",
        href: "/pricing",
    },
    {
        icon: Mail,
        label: "Course updates",
        href: "/mail",
    },
    {
        icon: Settings,
        label: "Settings",
        href: "/user-profile",
    },

] // TODO: Add Customers, Analytics and stuffs