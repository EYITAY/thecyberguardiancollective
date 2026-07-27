import React from 'react';

interface StaticPageProps {
    title: string;
    content: string;
}

const StaticPage: React.FC<StaticPageProps> = ({ title, content }) => {
    const renderContent = (text: string) => {
        return text.split('\n').map((paragraph, index) => {
            if (paragraph.startsWith('## ')) {
                return <h2 key={index} className="text-2xl font-bold mt-8 mb-4">{paragraph.substring(3)}</h2>;
            }
             if (paragraph.startsWith('### ')) {
                return <h3 key={index} className="text-xl font-bold mt-6 mb-3">{paragraph.substring(4)}</h3>;
            }
            if (paragraph.startsWith('- ')) {
                 return <li key={index} className="ml-5 mb-2">{paragraph.substring(2)}</li>;
            }
            return <p key={index} className="mb-4">{paragraph}</p>;
        });
    };

    return (
        <div className="max-w-4xl mx-auto bg-brand-light-bg border border-brand-border rounded-lg p-6 md:p-10 animate-fade-in-up">
            <header className="border-b border-brand-border pb-6 mb-6">
                <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">{title}</h1>
            </header>
            <div className="prose prose-invert prose-lg max-w-none 
                            prose-headings:text-white prose-headings:font-bold 
                            prose-a:text-brand-primary hover:prose-a:underline
                            prose-strong:text-slate-200
                            prose-blockquote:border-l-brand-primary prose-blockquote:text-slate-400
                            prose-li:marker:text-brand-primary">
                {renderContent(content)}
            </div>
        </div>
    );
};

export default StaticPage;