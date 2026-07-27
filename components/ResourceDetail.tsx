import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { DownloadIcon, getResourceIcon } from '../constants/icons';
import Button from './Button';
import { Tier, ContentItem, Author } from '../types';
import UpgradeRequired from './UpgradeRequired';
import { useAuth } from './AIAssistant';

// Helper to determine if user has access
const hasAccess = (requiredTier: Tier, userTier: Tier) => {
    // Free content is accessible to everyone
    if (requiredTier === Tier.UNSUBSCRIBED) return true;
    
    // Annual subscribers can access all content
    if (userTier === Tier.ANNUAL) return true;
    
    // Monthly subscribers can access Monthly and Unsubscribed content
    if (userTier === Tier.MONTHLY && requiredTier === Tier.MONTHLY) return true;

    return false;
};

const ResourceDetail: React.FC<{ resources: ContentItem[] }> = ({ resources }) => {
    const { currentUser } = useAuth();
    const { resourceId } = useParams<{ resourceId: string }>();
    const resource = resources.find(r => r._id === resourceId);

    if (!currentUser) {
        return null;
    }

    if (!resource) {
        return (
            <div className="text-center py-20">
                <h1 className="text-3xl font-bold text-white mb-4">Resource Not Found</h1>
                <p className="text-slate-400">We couldn't find the resource you were looking for.</p>
                <Link to="/resources" className="mt-6 inline-block px-5 py-2 text-sm font-semibold text-brand-navy bg-brand-primary rounded-md hover:bg-teal-400 transition-colors">
                    Back to Resources
                </Link>
            </div>
        );
    }
    
    const canAccess = hasAccess(resource.requiredTier, currentUser.tier);

    const formattedDate = resource.date ? new Date(resource.date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }) : '';

    const handleDownload = () => {
        if (resource.pdfBase64) {
            const link = document.createElement('a');
            link.href = `data:application/pdf;base64,${resource.pdfBase64}`;
            link.download = `${resource.title.replace(/\s+/g, '_')}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="max-w-6xl mx-auto"
        >
            <div className="mb-8">
                <Link to="/resources" className="text-sm font-semibold text-brand-primary hover:underline">
                    &larr; Back to Resources
                </Link>
            </div>

            <article className="bg-brand-light-bg border border-brand-border rounded-lg overflow-hidden">
                 {resource.type === 'article' && resource.imageUrl && (
                    <img src={resource.imageUrl} alt={resource.title} className="w-full h-60 md:h-80 object-cover" />
                )}

                <div className="p-6 md:p-10">
                    <header className="border-b border-brand-border pb-6 mb-6">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-10 h-10 text-brand-primary">{getResourceIcon(resource.type)}</div>
                            <span className="text-sm uppercase font-semibold text-brand-primary tracking-wider">{resource.type}</span>
                        </div>
                        <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">{resource.title}</h1>
                        {formattedDate && <p className="text-slate-400 mt-3">Published on {formattedDate}</p>}
                    </header>
                    
                    {canAccess ? (
                        <>
                            {resource.type === 'video' && resource.videoUrl && (
                                <div className="aspect-video mb-6">
                                    <iframe 
                                        src={resource.videoUrl} 
                                        title={resource.title} 
                                        frameBorder="0" 
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                                        allowFullScreen
                                        className="w-full h-full rounded-lg"
                                    ></iframe>
                                </div>
                            )}
                            
                            {resource.pdfBase64 && (
                                <div className="my-6 p-4 bg-slate-900/50 rounded-lg flex items-center justify-between">
                                    <div>
                                        <h4 className="font-bold text-white">Downloadable Resource</h4>
                                        <p className="text-sm text-slate-400">Get the full toolkit as a PDF.</p>
                                    </div>
                                    <Button onClick={handleDownload}>
                                        <DownloadIcon className="w-5 h-5 mr-2" />
                                        Download Toolkit
                                    </Button>
                                </div>
                            )}

                            <div 
                                className="prose prose-invert prose-lg max-w-none 
                                        prose-headings:text-white prose-headings:font-bold 
                                        prose-a:text-brand-primary hover:prose-a:underline
                                        prose-strong:text-slate-200
                                        prose-blockquote:border-l-brand-primary prose-blockquote:text-slate-400
                                        prose-li:marker:text-brand-primary"
                            >
                                {resource.fullContent?.split('\n').map((paragraph, index) => {
                                    if (paragraph.startsWith('## ')) {
                                        return <h2 key={index} className="text-2xl font-bold mt-8 mb-4">{paragraph.substring(3)}</h2>;
                                    }
                                    if (paragraph.startsWith('### ')) {
                                        return <h3 key={index} className="text-xl font-bold mt-6 mb-3">{paragraph.substring(4)}</h3>;
                                    }
                                    if (paragraph.startsWith('- [ ]')) {
                                        return <li key={index} className="list-none -indent-5 pl-5 mb-2"><span className="inline-block w-4 h-4 border-2 border-slate-500 rounded-sm mr-2 align-middle"></span>{paragraph.substring(5)}</li>
                                    }
                                    return <p key={index} className="mb-4">{paragraph}</p>;
                                })}
                            </div>
                        </>
                    ) : (
                        <UpgradeRequired 
                            featureName={`this ${resource.type}`} 
                            userTier={currentUser.tier} 
                            displayMode="inline" 
                            targetTier={resource.requiredTier}
                        />
                    )}
                </div>
            </article>
        </motion.div>
    );
};

export default ResourceDetail;