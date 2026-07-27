import React from 'react';
import { Link } from 'react-router-dom';
import Button from './Button';
import { GuardianShieldIcon } from '../constants/icons';

const AccessDenied: React.FC = () => {
    return (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
            <GuardianShieldIcon className="w-24 h-24 text-red-500/50 mb-4" />
            <h1 className="text-4xl font-extrabold text-white mb-2">Access Denied</h1>
            <p className="text-slate-400 max-w-md mb-6">
                You do not have the necessary permissions to view this page. This area is restricted to administrators only.
            </p>
            <Button as={Link} to="/" size="lg">
                Return to Homepage
            </Button>
        </div>
    );
};

export default AccessDenied;