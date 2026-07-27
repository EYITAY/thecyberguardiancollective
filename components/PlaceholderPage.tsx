import React from 'react';
import { Link } from 'react-router-dom';
import Button from './Button';

const PlaceholderPage: React.FC<{ title: string }> = ({ title }) => {
    return (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-16">
            <h1 className="text-4xl font-extrabold text-white">{title}</h1>
            <p className="text-slate-400 mt-4 max-w-lg">This page is currently under construction. Please check back later for more information.</p>
            <Button as={Link} to="/" size="lg" className="mt-8">
                Return to Homepage
            </Button>
        </div>
    );
};

export default PlaceholderPage;