import React from 'react';
import { Link } from 'react-router-dom';
import { Page } from '../types';

const pageToPath = (page: Page): string => {
    return `/${page.toString().toLowerCase().replace(/\s/g, '-')}`;
}

const FooterLink: React.FC<{ page: Page }> = ({ page }) => {
  return (
    <Link
      to={pageToPath(page)}
      className="text-sm text-slate-400 hover:text-brand-primary transition-colors duration-200"
    >
      {page}
    </Link>
  );
};


const Footer: React.FC = () => {
  const links = [
    Page.TermsOfService,
    Page.PrivacyPolicy,
    Page.CookiePolicy,
    Page.RefundPolicy,
    Page.Merch,
    Page.Contact,
    Page.EEA,
    Page.CCPA,
  ];

  return (
    <footer className="bg-slate-900/50 text-gray-400 border-t border-brand-border">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8 text-center">
        <div className="flex justify-center items-center flex-wrap gap-x-6 gap-y-2 mb-6">
          <Link to="/docs" className="text-sm font-semibold text-brand-primary hover:text-white transition-colors duration-200">
            📖 Documentation & Guidelines
          </Link>
          {links.map(page => (
            <FooterLink key={page} page={page} />
          ))}
        </div>
        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} The Cyber Guardian Collective. All rights reserved. | A Collective of CyberPlanet LLC. | <Link to="/admin" className="text-slate-600 hover:text-slate-400 transition-colors">Admin Portal</Link>
        </p>
      </div>
    </footer>
  );
};

export default Footer;