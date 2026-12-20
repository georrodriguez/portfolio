'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface SlideTransitionLinkProps {
    href: string;
    direction?: 'left' | 'right';
    className?: string;
    style?: React.CSSProperties;
    children: React.ReactNode;
}

export default function SlideTransitionLink({
    href,
    direction = 'right',
    className = '',
    style,
    children,
}: SlideTransitionLinkProps) {
    const router = useRouter();
    const [sliding, setSliding] = useState(false);

    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
        if (
            e.metaKey ||
            e.ctrlKey ||
            e.shiftKey ||
            e.altKey ||
            href.startsWith('#')
        ) {
            return;
        }
        e.preventDefault();
        if (sliding) return;
        setSliding(true);

        window.setTimeout(() => {
            router.push(href);
        }, 240);
    };

    return (
        <>
            <a href={href} onClick={handleClick} className={className} style={style}>
                {children}
            </a>

            {sliding && (
                <div
                    aria-hidden="true"
                    className={`pointer-events-none fixed inset-0 z-[100] border-[#f0ede6]/30 bg-[#050608] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${direction === 'right'
                            ? 'translate-x-0 border-l'
                            : 'translate-x-0 border-r'
                        }`}
                />
            )}
        </>
    );
}