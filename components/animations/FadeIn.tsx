
"use client"

import { motion } from "framer-motion"

export default function FadeIn({ 
    children, 
    delay = 0, 
    className = "",
    direction = "up"
}: { 
    children: React.ReactNode, 
    delay?: number,
    className?: string,
    direction?: "up" | "down" | "left" | "right" | "none"
}) {
    const variants = {
        hidden: { 
            opacity: 0, 
            y: direction === "up" ? 20 : direction === "down" ? -20 : 0,
            x: direction === "left" ? 20 : direction === "right" ? -20 : 0
        },
        visible: { 
            opacity: 1, 
            y: 0, 
            x: 0,
            transition: { 
                duration: 0.5, 
                delay,
                ease: "easeOut" 
            } 
        }
    }

    return (
        <motion.div
            initial="hidden"
            animate="visible"
            variants={variants as any}
            className={className}
        >
            {children}
        </motion.div>
    )
}
