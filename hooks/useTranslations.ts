import { useMemo } from 'react';

const translations = {
    en: {
        accessibility: {
            tooltip: 'Accessibility Settings',
            title: 'Accessibility',
            textSize: 'Text Size',
            normal: 'Normal',
            large: 'Large',
            xlarge: 'Extra Large',
            contrast: 'Contrast',
            high: 'High',
            motion: 'Motion',
            reduceMotion: 'Reduce Motion',
        },
    },
};

// A simple hook for i18n. In a real app, this would be more robust.
export const useTranslations = (language = 'en') => {
    const t = useMemo(() => (key: string) => {
        const keys = key.split('.');
        let result: any = translations[language as keyof typeof translations];
        for (const k of keys) {
            result = result?.[k];
            if (result === undefined) {
                return key; // Return the key itself if not found
            }
        }
        return result;
    }, [language]);

    return { t };
};