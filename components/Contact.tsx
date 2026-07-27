import React, { useState } from 'react';
import { PaperAirplaneIcon } from '../constants/icons';
import Button from './Button';

// Moved InputField outside the Contact component to prevent re-creation on every render.
// This is a core React principle to ensure component state is preserved and to avoid violating the Rules of Hooks.
const InputField = ({ id, label, type, error, value, onChange }: {
    id: 'name' | 'email';
    label: string;
    type: string;
    error: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-slate-300 mb-1">{label}</label>
        <input 
            type={type} 
            name={id} 
            id={id} 
            value={value}
            onChange={onChange}
            className={`w-full bg-slate-700 border rounded-lg p-2 text-sm text-white placeholder-gray-400 focus:ring-2 focus:ring-brand-primary focus:outline-none transition ${error ? 'border-red-500' : 'border-slate-600'}`}
        />
        {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
);


const Contact: React.FC = () => {
    const [formData, setFormData] = useState({ name: '', email: '', message: '' });
    const [errors, setErrors] = useState({ name: '', email: '', message: '' });
    const [isSubmitted, setIsSubmitted] = useState(false);

    const validate = () => {
        let tempErrors = { name: '', email: '', message: '' };
        let isValid = true;

        if (!formData.name) {
            tempErrors.name = 'Name is required.';
            isValid = false;
        }
        if (!formData.email) {
            tempErrors.email = 'Email is required.';
            isValid = false;
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            tempErrors.email = 'Email is not valid.';
            isValid = false;
        }
        if (!formData.message) {
            tempErrors.message = 'Message is required.';
            isValid = false;
        }

        setErrors(tempErrors);
        return isValid;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (validate()) {
            console.log('Form submitted:', formData);
            // Here you would typically send the data to a server
            setIsSubmitted(true);
        }
    };

    if (isSubmitted) {
        return (
            <div className="text-center py-20 animate-fade-in-up">
                <h1 className="text-3xl font-bold text-white mb-4">Thank You!</h1>
                <p className="text-slate-400">Your message has been sent successfully. We'll get back to you shortly.</p>
            </div>
        );
    }

    return (
        <div className="animate-fade-in-up">
            <header className="text-center mb-12">
                <h1 className="text-4xl font-extrabold text-white">Contact Us</h1>
                <p className="text-slate-400 mt-2">We'd love to hear from you. Reach out with any questions or feedback.</p>
            </header>
            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="bg-brand-light-bg border border-brand-border rounded-lg p-8">
                    <h2 className="text-2xl font-bold text-white mb-6">Send us a Message</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <InputField 
                            id="name" 
                            label="Full Name" 
                            type="text" 
                            error={errors.name} 
                            value={formData.name} 
                            onChange={handleChange as any} 
                        />
                        <InputField 
                            id="email" 
                            label="Email Address" 
                            type="email" 
                            error={errors.email} 
                            value={formData.email} 
                            onChange={handleChange as any} 
                        />
                         <div>
                            <label htmlFor="message" className="block text-sm font-medium text-slate-300 mb-1">Message</label>
                            <textarea 
                                name="message" 
                                id="message"
                                value={formData.message}
                                onChange={handleChange}
                                rows={5}
                                className={`w-full bg-slate-700 border rounded-lg p-2 text-sm text-white placeholder-gray-400 focus:ring-2 focus:ring-brand-primary focus:outline-none transition ${errors.message ? 'border-red-500' : 'border-slate-600'}`}
                            />
                             {errors.message && <p className="mt-1 text-xs text-red-400">{errors.message}</p>}
                        </div>
                        <div className="pt-2">
                             <Button type="submit" className="w-full">
                                <PaperAirplaneIcon className="w-5 h-5 mr-2" />
                                Send Message
                            </Button>
                        </div>
                    </form>
                </div>
                 <div className="space-y-6">
                     <h3 className="text-2xl font-bold text-white">Contact Information</h3>
                     <div className="text-slate-300">
                        <p className="font-semibold">CyberPlanet LLC</p>
                        <p>123 Digital Way</p>
                        <p>Tech City, TC 54321</p>
                        <p>United States</p>
                     </div>
                     <div className="text-slate-300">
                        <p className="font-semibold">Email Us</p>
                        <a href="mailto:support@cyberguardian.app" className="text-brand-primary hover:underline">support@cyberguardian.app</a>
                     </div>
                     <div className="text-slate-300">
                        <p className="font-semibold">Business Hours</p>
                        <p>Monday - Friday</p>
                        <p>9:00 AM - 5:00 PM (EST)</p>
                     </div>
                </div>
            </div>
        </div>
    );
};

export default Contact;