export interface PageTransitionProps {
    children: React.ReactNode;
    /** Duration in seconds for entrance animation */
    duration?: number;
    /** Delay before animation starts */
    delay?: number;
    /** CSS class for the wrapper */
    className?: string;
}

export interface PageTransitionRef {
    /** Play exit animation. Returns a promise that resolves when done. */
    playExit: () => Promise<void>;
}
