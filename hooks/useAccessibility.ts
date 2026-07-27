import React, { createContext, useState, useEffect, useContext, useMemo, useCallback, ReactNode, FC } from 'react';

interface AccessibilitySettings {
    contrastMode: 'default' | 'high' | 'grayscale';
    animationsDisabled: boolean;
    fontSize: 'default' | 'large' | 'xlarge';
    textToSpeech: boolean;
    underlineLinks: boolean;
}

interface AccessibilityContextType {
    settings: AccessibilitySettings;
    updateSetting: <K extends keyof AccessibilitySettings>(key: K, value: AccessibilitySettings[K]) => void;
}

const defaultSettings: AccessibilitySettings = {
    contrastMode: 'default',
    animationsDisabled: false,
    fontSize: 'default',
    textToSpeech: false,
    underlineLinks: false,
};

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const AccessibilityProvider: FC<{ children: ReactNode }> = ({ children }) => {
    const [settings, setSettings] = useState<AccessibilitySettings>(() => {
        try {
            const savedSettings = localStorage.getItem('accessibility-settings');
            if (savedSettings && savedSettings !== 'undefined' && savedSettings !== 'null') {
                const parsed = JSON.parse(savedSettings);
                if (parsed && typeof parsed === 'object') {
                    return { ...defaultSettings, ...parsed };
                }
            }
            return defaultSettings;
        } catch (error) {
            console.error("Failed to parse accessibility settings from localStorage", error);
            return defaultSettings;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem('accessibility-settings', JSON.stringify(settings));
        } catch (error) {
            console.error("Failed to save accessibility settings to localStorage", error);
        }

        const root = document.documentElement;
        const body = document.body;
        const contentWrapper = document.querySelector('.main-content-wrapper');

        // Contrast Modes
        body.classList.remove('high-contrast');
        contentWrapper?.classList.remove('grayscale-mode');
        
        if (settings.contrastMode === 'high') {
            body.classList.add('high-contrast');
        } else if (settings.contrastMode === 'grayscale') {
            contentWrapper?.classList.add('grayscale-mode');
        }

        // Animations
        root.classList.toggle('animations-disabled', settings.animationsDisabled);

        // Font Size
        root.classList.remove('font-size-large', 'font-size-xlarge');
        if (settings.fontSize === 'large') {
            root.classList.add('font-size-large');
        } else if (settings.fontSize === 'xlarge') {
            root.classList.add('font-size-xlarge');
        }
        
        // Underline links
        body.classList.toggle('links-underlined', settings.underlineLinks);

        // Text to Speech
        const handleSpeak = (event: Event) => {
            const target = event.target as HTMLElement;
            const readableElements = 'p, h1, h2, h3, h4, a, button, blockquote, li, [aria-label]';
            const closestReadable = target.closest(readableElements);

            if (closestReadable instanceof HTMLElement) {
                const text = closestReadable.getAttribute('aria-label') || closestReadable.innerText;
                if (text) {
                    const utterance = new SpeechSynthesisUtterance(text);
                    window.speechSynthesis.cancel(); // Stop any previous speech
                    window.speechSynthesis.speak(utterance);
                }
            }
        };

        if (settings.textToSpeech) {
            document.body.addEventListener('mouseover', handleSpeak);
            document.body.addEventListener('focus', handleSpeak, true);
        } else {
             window.speechSynthesis.cancel();
        }

        return () => {
            document.body.removeEventListener('mouseover', handleSpeak);
            document.body.removeEventListener('focus', handleSpeak, true);
        };

    }, [settings]);

    // FIX: Resolved a JSX parsing ambiguity by explicitly typing `useCallback`.
    // The previous generic function syntax was being misinterpreted as a JSX tag by the TypeScript parser.
    // This approach allows TypeScript to correctly infer parameter types without ambiguous syntax.
    const updateSetting = useCallback<AccessibilityContextType['updateSetting']>(
        (key, value) => {
            setSettings(prev => ({ ...prev, [key]: value }));
        },
        [],
    );

    const value = useMemo(() => ({ settings, updateSetting }), [settings, updateSetting]);

    // FIX: Replaced JSX with React.createElement to resolve parsing errors in .ts file.
    // The TypeScript compiler does not process JSX syntax in files with a .ts extension,
    // causing it to misinterpret the tags as operators. Using React.createElement avoids this ambiguity.
    return React.createElement(AccessibilityContext.Provider, { value }, children);
};

export const useAccessibility = (): AccessibilityContextType => {
    const context = useContext(AccessibilityContext);
    if (context === undefined) {
        throw new Error('useAccessibility must be used within an AccessibilityProvider');
    }
    return context;
};
