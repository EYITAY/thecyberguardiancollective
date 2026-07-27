import React, { FC } from 'react';

interface SwitchProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label: string;
    description?: string;
}

const Switch: FC<SwitchProps> = ({ checked, onChange, label, description }) => {
    return (
        <div className="flex items-center justify-between">
            <div className="flex flex-col">
                <span className="font-semibold text-white">{label}</span>
                {description && <span className="text-sm text-gray-400">{description}</span>}
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                onClick={() => onChange(!checked)}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 focus:ring-offset-brand-light-bg ${checked ? 'bg-brand-primary' : 'bg-brand-border'}`}
            >
                <span
                    aria-hidden="true"
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${checked ? 'translate-x-5' : 'translate-x-0'}`}
                />
            </button>
        </div>
    );
};

export default Switch;
