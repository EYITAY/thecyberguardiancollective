import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { XIcon } from '../constants/icons';
import Button from './Button';
import Switch from './Switch';
import { useAccessibility } from '../hooks/useAccessibility';

interface AccessibilityPanelProps {
  onClose: () => void;
}

const Section: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
    <div>
        <h3 className="text-sm font-semibold text-gray-400 mb-3">{title}</h3>
        <div className="space-y-3">{children}</div>
    </div>
);

const SettingButton: React.FC<{ onClick: () => void, isActive: boolean, children: React.ReactNode }> = ({ onClick, isActive, children }) => (
    <Button
        variant={isActive ? 'primary' : 'secondary'}
        size="sm"
        onClick={onClick}
        className="flex-1"
    >
        {children}
    </Button>
);

const AccessibilityPanel: React.FC<AccessibilityPanelProps> = ({ onClose }) => {
  const { settings, updateSetting } = useAccessibility();

  return (
    // @ts-ignore
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      className="fixed bottom-24 right-6 z-50 w-80 bg-brand-light-bg rounded-2xl shadow-2xl border border-brand-border"
      role="dialog"
      aria-modal="true"
      aria-labelledby="accessibility-panel-title"
    >
      <header className="p-4 flex justify-between items-center border-b border-brand-border">
        <h2 id="accessibility-panel-title" className="font-semibold text-white">Accessibility Options</h2>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close Accessibility Panel">
          <XIcon className="h-5 w-5" />
        </Button>
      </header>
      <div className="p-4 space-y-6">
        <Section title="Text Size">
            <div className="flex items-center gap-2">
                <SettingButton onClick={() => updateSetting('fontSize', 'default')} isActive={settings.fontSize === 'default'}>Default</SettingButton>
                <SettingButton onClick={() => updateSetting('fontSize', 'large')} isActive={settings.fontSize === 'large'}>Large</SettingButton>
                <SettingButton onClick={() => updateSetting('fontSize', 'xlarge')} isActive={settings.fontSize === 'xlarge'}>X-Large</SettingButton>
            </div>
        </Section>
        <Section title="Contrast">
            <div className="flex items-center gap-2">
                <SettingButton onClick={() => updateSetting('contrastMode', 'default')} isActive={settings.contrastMode === 'default'}>Default</SettingButton>
                <SettingButton onClick={() => updateSetting('contrastMode', 'high')} isActive={settings.contrastMode === 'high'}>High</SettingButton>
                <SettingButton onClick={() => updateSetting('contrastMode', 'grayscale')} isActive={settings.contrastMode === 'grayscale'}>Grayscale</SettingButton>
            </div>
        </Section>
        <Section title="Motion & Content">
            <Switch checked={settings.animationsDisabled} onChange={(val) => updateSetting('animationsDisabled', val)} label="Disable Animations" />
            <Switch checked={settings.underlineLinks} onChange={(val) => updateSetting('underlineLinks', val)} label="Underline Links" />
            <Switch checked={settings.textToSpeech} onChange={(val) => updateSetting('textToSpeech', val)} label="Enable Text to Speech" description="Reads text when you hover over it." />
        </Section>
      </div>
    </motion.div>
  );
};

export default AccessibilityPanel;