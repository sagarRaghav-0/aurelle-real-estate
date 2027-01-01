export const siteConfig = {
    name: "Aurelle",

    tagline: "Beyond ordinary living.",

    description:
        "A luxury real estate development company creating exceptional residential and commercial spaces.",

    location: "Haryana, India",

    logo: "/branding/logo.svg",

    contact: {
        email: "sagarraghav071220@gmail.com",
        phone: "",
        whatsapp: "",
        address: "",
    },

    social: {
        instagram: "",
        linkedin: "",
        facebook: "",
        youtube: "",
    },

    navigation: [
        { label: "Home", href: "#home" },
        { label: "About", href: "#about" },
        { label: "Services", href: "#services" },
        { label: "Projects", href: "#projects" },
        { label: "Team", href: "#team" },
        { label: "Contact", href: "#contact" },
    ],

    features: {
        enable3DExperience: true,
        enableSmoothScroll: true,
        enableCustomCursor: true,
        enableIntro: true,
        showTeam: true,
        showTestimonials: false,
        showWhatsapp: false,
    },
} as const;

export const navLinks = siteConfig.navigation.filter(
    (item) => {
        if (item.href === "#home") return false;

        if (
            item.href === "#team" &&
            !siteConfig.features.showTeam
        ) {
            return false;
        }

        return true;
    }
);