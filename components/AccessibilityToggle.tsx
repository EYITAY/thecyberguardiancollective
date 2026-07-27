import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AccessibilityIcon } from '../constants/icons';
import AccessibilityPanel from './AccessibilityPanel';

const AccessibilityToggle: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <div className="fixed bottom-24 right-6 z-40">
                <div className="relative group">
                    <motion.button
                        aria-label="Open Accessibility Panel"
                        aria-expanded={isOpen}
                        onClick={() => setIsOpen(true)}
                        className="w-14 h-14 bg-brand-primary text-brand-navy rounded-full flex items-center justify-center shadow-lg hover:bg-teal-400 transition-opacity focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-navy focus:ring-brand-primary"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        <AccessibilityIcon className="w-7 h-7" />
                    </motion.button>
                     <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-max bg-black text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                        Accessibility Options
                    </div>
                </div>
            </div>
            <AnimatePresence>
                {isOpen && <AccessibilityPanel onClose={() => setIsOpen(false)} />}
            </AnimatePresence>
        </>
    );
};

export default AccessibilityToggle;