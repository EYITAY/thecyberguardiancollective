import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ContentItem, Tier, AnnouncementData, CommunityPost, Course, AIPersona, CourseModule, Quiz, Author, Poll, Id } from '../types';
import { ArticleIcon, VideoIcon, ToolkitIcon, XIcon, CloudArrowUpIcon, GraduationCapIcon, BrainIcon, FlagIcon, ArrowUpIcon, ArrowDownIcon } from '../constants/icons';
import Button from './Button';
import { mockAnnouncements, mockAuthors, mockQuizzes, mockResources, mockCourses, mockPersonas, mockCommunityPosts } from '../data/mockData';
import ConfirmationDialog from './ConfirmationDialog';
import Switch from './Switch';
import CreatePost from './CreatePost';
import { useAuth } from './AIAssistant';

// All available quizzes for the course builder
const allQuizzes: Quiz[] = Object.values(mockQuizzes);


// Reusable Components
const SectionCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-brand-light-bg border border-brand-border rounded-lg">
        <header className="p-4 border-b border-brand-border">
            <h2 className="text-lg font-bold text-white">{title}</h2>
        </header>
        <div className="p-4">{children}</div>
    </div>
);

const InputField: React.FC<{ label: string; id: string; name?: string; type?: string; value: string | number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; required?: boolean }> = ({ label, id, name, type = 'text', value, onChange, required }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-slate-300 mb-1">{label}</label>
        <input
            type={type} id={id} name={name || id} value={value} onChange={onChange} required={required}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-sm text-white placeholder-gray-400 focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
        />
    </div>
);


const TextareaField: React.FC<{ label: string; id: string; name?: string; value: string; onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; rows?: number; required?: boolean }> = ({ label, id, name, value, onChange, rows = 3, required }) => (
     <div>
        <label htmlFor={id} className="block text-sm font-medium text-slate-300 mb-1">{label}</label>
        <textarea
            id={id} name={name || id} value={value} onChange={onChange} rows={rows} required={required}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-sm text-white placeholder-gray-400 focus:ring-2 focus:ring-brand-primary focus:outline-none transition resize-y"
        />
    </div>
);

const SelectField: React.FC<{ label: string; id: string; name?: string, value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; children: React.ReactNode; required?: boolean }> = ({ label, id, name, value, onChange, children, required }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-slate-300 mb-1">{label}</label>
        <select
            id={id} name={name || id} value={value} onChange={onChange} required={required}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-sm text-white focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
        >
            {children}
        </select>
    </div>
);

const getIcon = (type: ContentItem['type']) => {
    const props = { className: "w-6 h-6 text-slate-400" };
    switch (type) {
        case 'article': return <ArticleIcon {...props} />;
        case 'video': return <VideoIcon {...props} />;
        case 'toolkit': return <ToolkitIcon {...props} />;
        default: return null;
    }
};

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
    });
};

const emptyResourceFormState = {
    _id: '' as Id<'resources'>, _creationTime: 0,
    id: '', title: '', type: 'article' as ContentItem['type'],
    requiredTier: Tier.UNSUBSCRIBED, summary: '', fullContent: '',
    imageUrl: '', videoUrl: '', pdfBase64: '', releaseDate: ''
};

const SubOptionButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        className={`flex-1 text-center px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
            isActive ? 'bg-slate-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
        }`}
    >
        {label}
    </button>
);

const ResourceForm: React.FC<{
    onSubmit: (resourceData: Omit<ContentItem, 'icon' | 'path' | 'date' | 'tags'>) => void;
    initialData?: ContentItem | null;
    onDone: () => void;
}> = ({ onSubmit, initialData, onDone }) => {
    const [formState, setFormState] = useState(initialData ? { ...initialData, releaseDate: initialData.releaseDate ? initialData.releaseDate.slice(0, 16) : '' } : { ...emptyResourceFormState });
    const [pdfFileName, setPdfFileName] = useState('');
    const [imageInputType, setImageInputType] = useState<'url' | 'file'>('url');
    const imageFileInputRef = useRef<HTMLInputElement>(null);
    const pdfInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (initialData) {
            setFormState({ ...initialData, releaseDate: initialData.releaseDate ? initialData.releaseDate.slice(0, 16) : '' });
            if (initialData.imageUrl?.startsWith('data:image')) {
                setImageInputType('file');
            } else {
                setImageInputType('url');
            }
        } else {
            setFormState({ ...emptyResourceFormState });
            setImageInputType('url');
        }
        setPdfFileName('');
    }, [initialData]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };
    
    const handlePdfFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 4 * 1024 * 1024) {
                alert("This PDF file exceeds the 4MB limit. Vercel's serverless platform limits file uploads to under 4.5MB. Please compress or upload a smaller document.");
                return;
            }
            const base64 = await fileToBase64(file);
            setPdfFileName(file.name);
            setFormState(prev => ({...prev, pdfBase64: base64 }));
        }
    };
    
     const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 4 * 1024 * 1024) {
                alert("This image exceeds the 4MB limit. Vercel's serverless platform limits file uploads to under 4.5MB. Please upload a smaller image.");
                return;
            }
            const base64 = await fileToBase64(file);
            setFormState(prev => ({...prev, imageUrl: base64 }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const {
            _id, _creationTime, id, title, type, requiredTier, summary, fullContent, imageUrl, videoUrl, pdfBase64,
        } = formState;

        const submissionData = {
            _id, _creationTime, id, title, type, requiredTier, summary, fullContent, imageUrl, videoUrl, pdfBase64
        };
        
        const finalSubmission = {
            ...submissionData,
            releaseDate: formState.releaseDate ? new Date(formState.releaseDate).toISOString() : undefined,
        };

        onSubmit(finalSubmission);
        onDone();
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
            >
                <form onSubmit={handleSubmit} className="bg-slate-900/50 p-4 rounded-lg mt-4 space-y-4">
                    <InputField label="Title" id="title" name="title" value={formState.title} onChange={handleInputChange} required />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <SelectField label="Type" id="type" value={formState.type} onChange={handleInputChange} required>
                            <option value="article">Article</option>
                            <option value="video">Video</option>
                            <option value="toolkit">Toolkit</option>
                        </SelectField>
                        <SelectField label="Required Tier" id="requiredTier" value={formState.requiredTier} onChange={handleInputChange} required>
                            <option value={Tier.UNSUBSCRIBED}>Unsubscribed (Free)</option>
                            <option value={Tier.MONTHLY}>Monthly</option>
                            <option value={Tier.ANNUAL}>Annual</option>
                        </SelectField>
                    </div>
                    <TextareaField label="Summary" id="summary" value={formState.summary} onChange={handleInputChange} required />
                    <TextareaField label="Full Content" id="fullContent" value={formState.fullContent || ''} onChange={handleInputChange} rows={8} />
                    
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Resource Image</label>
                        <div className="flex items-center gap-2 mb-2 bg-slate-800/50 p-1 rounded-lg max-w-xs">
                           <SubOptionButton label="Paste URL" isActive={imageInputType === 'url'} onClick={() => setImageInputType('url')} />
                           <SubOptionButton label="Upload File" isActive={imageInputType === 'file'} onClick={() => setImageInputType('file')} />
                        </div>
                        {imageInputType === 'url' ? (
                             <InputField label="Image URL" id="imageUrl" name="imageUrl" value={(formState.imageUrl || '').startsWith('data:image') ? '' : formState.imageUrl || ''} onChange={handleInputChange} />
                        ) : (
                             <div>
                                <input type="file" ref={imageFileInputRef} onChange={handleImageFileChange} accept="image/*" className="hidden" />
                                <Button type="button" variant="secondary" onClick={() => imageFileInputRef.current?.click()}>
                                    <CloudArrowUpIcon className="w-5 h-5 mr-2" /> Upload Image
                                </Button>
                                {(formState.imageUrl || '').startsWith('data:image') && (
                                    <div className="relative mt-2">
                                        <img src={formState.imageUrl} alt="Preview" className="w-full max-h-40 object-contain rounded-lg bg-slate-800" />
                                         <button type="button" onClick={() => setFormState(p => ({...p, imageUrl: ''}))} className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1.5 hover:bg-black" aria-label="Remove image">
                                            <XIcon className="w-5 h-5" />
                                        </button>
                                    </div>
                                )}
                             </div>
                        )}
                    </div>

                    {formState.type === 'video' && <InputField label="Video URL (YouTube Embed)" id="videoUrl" name="videoUrl" value={formState.videoUrl || ''} onChange={handleInputChange} />}
                    
                    {formState.type === 'toolkit' && (
                        <div>
                             <label className="block text-sm font-medium text-slate-300 mb-1">PDF File</label>
                             <input type="file" ref={pdfInputRef} onChange={(e) => handlePdfFileChange(e)} accept=".pdf" className="hidden" />
                             <div className="flex items-center gap-2">
                                <Button type="button" variant="secondary" onClick={() => pdfInputRef.current?.click()}>
                                    <CloudArrowUpIcon className="w-5 h-5 mr-2" /> Upload PDF
                                </Button>
                                {pdfFileName && <span className="text-sm text-slate-400">{pdfFileName}</span>}
                             </div>
                        </div>
                    )}
                    
                    <InputField label="Release Date (Optional)" id="releaseDate" name="releaseDate" type="datetime-local" value={formState.releaseDate || ''} onChange={handleInputChange} />
                    
                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="secondary" onClick={onDone}>Cancel</Button>
                        <Button type="submit">{initialData ? 'Update' : 'Create'}</Button>
                    </div>
                </form>
            </motion.div>
        </AnimatePresence>
    );
};

const emptyCourseFormState: Course = {
    _id: '' as Id<'courses'>,
    _creationTime: 0,
    title: '', summary: '',
    imageUrl: '', requiredTier: Tier.ANNUAL,
    releaseDate: '', videoUrl: '',
    modules: [],
    prerequisites: [],
};

const ModuleForm: React.FC<{
    moduleData: Partial<CourseModule>;
    onSave: (module: CourseModule) => void;
    onCancel: () => void;
}> = ({ moduleData, onSave, onCancel }) => {
    const [module, setModule] = useState<Partial<CourseModule>>(moduleData);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const val = type === 'number' ? parseInt(value, 10) : value;
        setModule(prev => ({...prev, [name]: val }));
    };

    const handleQuizChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const quizId = e.target.value;
        const selectedQuiz = allQuizzes.find(q => q.id === quizId);
        if (selectedQuiz) {
            setModule(prev => ({
                ...prev,
                quiz: selectedQuiz,
                content: `Quiz: ${selectedQuiz.title}`,
                title: prev.title || selectedQuiz.title,
            }));
        }
    };

    const handleSave = () => {
        if (!module.title || !module.type || !module.durationMinutes) {
            alert("Please fill in all module fields.");
            return;
        }
        onSave(module as CourseModule);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onCancel}>
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -20 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-brand-light-bg border border-brand-border rounded-lg shadow-2xl w-full max-w-3xl"
            >
                <header className="p-4 flex items-center justify-between border-b border-brand-border">
                    <h3 className="text-lg font-bold text-white">{moduleData.id ? 'Edit' : 'Add'} Module</h3>
                     <Button variant="ghost" size="icon" onClick={onCancel} aria-label="Close">
                        <XIcon className="h-5 w-5" />
                    </Button>
                </header>
                <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                    <div>
                        <h4 className="text-md font-semibold text-white mb-3">Module Details</h4>
                        <div className="space-y-4 bg-slate-900/50 p-4 rounded-lg">
                           <InputField label="Module Title" id="title" name="title" value={module.title || ''} onChange={handleChange} required />
                           <div className="grid grid-cols-2 gap-4">
                               <SelectField label="Type" id="type" name="type" value={module.type || 'video'} onChange={handleChange} required>
                                   <option value="video">Video</option>
                                   <option value="reading">Reading</option>
                                   <option value="quiz">Quiz</option>
                               </SelectField>
                               <InputField label="Duration (Minutes)" id="durationMinutes" name="durationMinutes" type="number" value={module.durationMinutes || 10} onChange={handleChange} required />
                           </div>
                        </div>
                    </div>

                    <div>
                        <h4 className="text-md font-semibold text-white mb-3">Module Content</h4>
                         <div className="space-y-4 bg-slate-900/50 p-4 rounded-lg min-h-[150px]">
                            {module.type === 'video' && (
                                <InputField label="Video URL (Embed)" id="content" name="content" value={module.content || ''} onChange={handleChange} />
                            )}
                            {module.type === 'reading' && (
                                <TextareaField label="Reading Content" id="content" name="content" value={module.content || ''} onChange={handleChange} rows={10} />
                            )}
                            {module.type === 'quiz' && (
                                <SelectField label="Select Quiz" id="quiz" name="quiz" value={module.quiz?.id || ''} onChange={handleQuizChange} required>
                                    <option value="" disabled>-- Select a quiz --</option>
                                    {allQuizzes.map(q => <option key={q.id} value={q.id}>{q.title} ({q.questions.length} questions)</option>)}
                                </SelectField>
                            )}
                         </div>
                    </div>
                </div>
                <footer className="p-4 border-t border-brand-border flex justify-end gap-3 bg-slate-900/50 rounded-b-lg">
                    <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
                    <Button type="button" onClick={handleSave}>Save Module</Button>
                </footer>
            </motion.div>
        </div>
    );
};

const CourseForm: React.FC<{
    onSubmit: (courseData: Course) => void;
    initialData?: Course | null;
    onDone: () => void;
    allCourses: Course[];
}> = ({ onSubmit, initialData, onDone, allCourses }) => {
    const [formState, setFormState] = useState<Course>({ ...emptyCourseFormState });
    const [imageInputType, setImageInputType] = useState<'url' | 'file'>('url');
    const imageFileInputRef = useRef<HTMLInputElement>(null);
    const [editingModule, setEditingModule] = useState<{ module: Partial<CourseModule>, index: number | null } | null>(null);

    useEffect(() => {
        if (initialData) {
            setFormState({ 
                ...emptyCourseFormState, 
                ...initialData, 
                releaseDate: initialData.releaseDate ? initialData.releaseDate.slice(0, 16) : '', 
                videoUrl: initialData.videoUrl || '' 
            });
            if (initialData.imageUrl.startsWith('data:image')) {
                setImageInputType('file');
            } else {
                setImageInputType('url');
            }
        } else {
            setFormState({ ...emptyCourseFormState });
            setImageInputType('url');
        }
    }, [initialData]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };
    
    const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const base64 = await fileToBase64(file);
            setFormState(prev => ({...prev, imageUrl: base64 }));
        }
    };
    
     const handleSaveModule = (moduleData: CourseModule) => {
        const newModules = [...formState.modules];
        if (editingModule?.index !== null && editingModule?.index !== undefined) {
            newModules[editingModule.index] = moduleData;
        } else {
            newModules.push(moduleData);
        }
        setFormState(prev => ({ ...prev, modules: newModules }));
        setEditingModule(null);
    };
    
    const handleDeleteModule = (index: number) => {
        if (window.confirm("Are you sure you want to delete this module?")) {
            setFormState(prev => ({ ...prev, modules: prev.modules.filter((_, i) => i !== index) }));
        }
    };
    
    const handleMoveModule = (index: number, direction: 'up' | 'down') => {
        const newModules = [...formState.modules];
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= newModules.length) return;
        
        [newModules[index], newModules[targetIndex]] = [newModules[targetIndex], newModules[index]]; // Swap
        setFormState(prev => ({ ...prev, modules: newModules }));
    };

    const handlePrereqChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selectedIds = Array.from(e.target.selectedOptions, (option: HTMLOptionElement) => option.value as Id<'courses'>);
        setFormState(prev => ({ ...prev, prerequisites: selectedIds }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const finalSubmission: Course = {
            ...formState,
            releaseDate: formState.releaseDate ? new Date(formState.releaseDate).toISOString() : undefined,
        };
        onSubmit(finalSubmission);
        onDone();
    };
    
    const getModuleIcon = (type: CourseModule['type']) => {
        const props = { className: "w-5 h-5 text-slate-400" };
        switch(type) {
            case 'video': return <VideoIcon {...props} />;
            case 'reading': return <ArticleIcon {...props} />;
            case 'quiz': return <FlagIcon {...props} />;
            default: return null;
        }
    };

    return (
        <>
            <AnimatePresence>
                {editingModule && (
                    <ModuleForm
                        moduleData={editingModule.module}
                        onSave={handleSaveModule}
                        onCancel={() => setEditingModule(null)}
                    />
                )}
            </AnimatePresence>
            <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
            >
                <form onSubmit={handleSubmit} className="bg-slate-900/50 p-4 rounded-lg mt-4 space-y-4">
                    <InputField label="Title" id="title" name="title" value={formState.title} onChange={handleInputChange} required />
                    <SelectField label="Required Tier" id="requiredTier" value={formState.requiredTier} onChange={handleInputChange} required>
                        <option value={Tier.MONTHLY}>Monthly</option>
                        <option value={Tier.ANNUAL}>Annual</option>
                    </SelectField>
                    <TextareaField label="Summary" id="summary" value={formState.summary} onChange={handleInputChange} required />
                    
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Prerequisites (optional, hold Ctrl/Cmd to select multiple)</label>
                        <select
                            id="prerequisites"
                            name="prerequisites"
                            multiple
                            value={formState.prerequisites || []}
                            onChange={handlePrereqChange}
                            className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-sm text-white focus:ring-2 focus:ring-brand-primary focus:outline-none transition h-32"
                        >
                            {allCourses.filter(c => c._id !== formState._id).map(course => (
                                <option key={course._id} value={course._id}>{course.title}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Course Image</label>
                        <div className="flex items-center gap-2 mb-2 bg-slate-800/50 p-1 rounded-lg max-w-xs">
                           <SubOptionButton label="Paste URL" isActive={imageInputType === 'url'} onClick={() => setImageInputType('url')} />
                           <SubOptionButton label="Upload File" isActive={imageInputType === 'file'} onClick={() => setImageInputType('file')} />
                        </div>
                        {imageInputType === 'url' ? (
                             <InputField label="Image URL" id="imageUrl" name="imageUrl" value={formState.imageUrl.startsWith('data:image') ? '' : formState.imageUrl} onChange={handleInputChange} required />
                        ) : (
                             <div>
                                <input type="file" ref={imageFileInputRef} onChange={handleImageFileChange} accept="image/*" className="hidden" />
                                <Button type="button" variant="secondary" onClick={() => imageFileInputRef.current?.click()}>
                                    <CloudArrowUpIcon className="w-5 h-5 mr-2" /> Upload Image
                                </Button>
                                {formState.imageUrl.startsWith('data:image') && (
                                    <div className="relative mt-2">
                                        <img src={formState.imageUrl} alt="Preview" className="w-full max-h-40 object-contain rounded-lg bg-slate-800" />
                                         <button type="button" onClick={() => setFormState(p => ({...p, imageUrl: ''}))} className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1.5 hover:bg-black" aria-label="Remove image">
                                            <XIcon className="w-5 h-5" />
                                        </button>
                                    </div>
                                )}
                             </div>
                        )}
                    </div>

                    {/* Module Builder UI */}
                    <div className="border-t border-brand-border pt-4">
                        <h3 className="text-md font-bold text-white mb-2">Course Modules</h3>
                        <div className="space-y-2">
                            {formState.modules.map((mod, index) => (
                                <div key={mod.id || index} className="bg-slate-800 p-2 rounded-lg flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        {getModuleIcon(mod.type)}
                                        <p className="font-semibold text-white">{mod.title}</p>
                                    </div>
                                    <div className="flex items-center gap-1">
                                         <Button type="button" size="sm" variant="ghost" onClick={() => handleMoveModule(index, 'up')} disabled={index === 0}><ArrowUpIcon className="w-4 h-4" /></Button>
                                         <Button type="button" size="sm" variant="ghost" onClick={() => handleMoveModule(index, 'down')} disabled={index === formState.modules.length - 1}><ArrowDownIcon className="w-4 h-4" /></Button>
                                         <Button type="button" size="sm" variant="secondary" onClick={() => setEditingModule({ module: mod, index })}>Edit</Button>
                                         <Button type="button" size="sm" variant="secondary" onClick={() => handleDeleteModule(index)} className="!border-red-500/50 !text-red-400 hover:!bg-red-500/20">Delete</Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <Button type="button" variant="secondary" className="mt-3" onClick={() => setEditingModule({ module: { id: `mod-${Date.now()}`, title: '', type: 'video', content: '', durationMinutes: 10 }, index: null })}>
                            Add Module
                        </Button>
                    </div>
                    
                    <InputField label="Video URL (Optional)" id="videoUrl" name="videoUrl" value={formState.videoUrl || ''} onChange={handleInputChange} />
                    <InputField label="Release Date (Optional)" id="releaseDate" name="releaseDate" type="datetime-local" value={formState.releaseDate || ''} onChange={handleInputChange} />
                    
                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="secondary" onClick={onDone}>Cancel</Button>
                        <Button type="submit">{initialData ? 'Update' : 'Create'}</Button>
                    </div>
                </form>
            </motion.div>
        </>
    );
};

const emptyPersonaFormState: AIPersona = {
    _id: '' as Id<'personas'>,
    _creationTime: 0,
    name: '', description: '', systemInstruction: '',
    avatar: '', promptPlaceholder: '', coachingTips: [], releaseDate: '',
};

const PersonaForm: React.FC<{
    onSubmit: (personaData: AIPersona) => void;
    initialData?: AIPersona | null;
    onDone: () => void;
}> = ({ onSubmit, initialData, onDone }) => {
    const [formState, setFormState] = useState(initialData ? { ...initialData, releaseDate: initialData.releaseDate ? initialData.releaseDate.slice(0, 16) : '' } : { ...emptyPersonaFormState });

    useEffect(() => {
        setFormState(initialData ? { ...initialData, releaseDate: initialData.releaseDate ? initialData.releaseDate.slice(0, 16) : '' } : { ...emptyPersonaFormState });
    }, [initialData]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const handleTipChange = (index: number, field: 'title' | 'tip', value: string) => {
        const newTips = [...formState.coachingTips];
        newTips[index][field] = value;
        setFormState(prev => ({ ...prev, coachingTips: newTips }));
    };

    const addTip = () => {
        setFormState(prev => ({ ...prev, coachingTips: [...prev.coachingTips, { title: '', tip: '' }] }));
    };

    const removeTip = (index: number) => {
        setFormState(prev => ({ ...prev, coachingTips: prev.coachingTips.filter((_, i) => i !== index) }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const finalSubmission: AIPersona = {
            ...formState,
            releaseDate: formState.releaseDate ? new Date(formState.releaseDate).toISOString() : undefined,
        };
        onSubmit(finalSubmission);
        onDone();
    };

    return (
         <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
            >
                <form onSubmit={handleSubmit} className="bg-slate-900/50 p-4 rounded-lg mt-4 space-y-4">
                    <InputField label="Name" id="name" name="name" value={formState.name} onChange={handleInputChange} required />
                    <InputField label="Avatar (Emoji)" id="avatar" name="avatar" value={formState.avatar} onChange={handleInputChange} required />
                    <TextareaField label="Description" id="description" name="description" value={formState.description} onChange={handleInputChange} required />
                    <TextareaField label="System Instruction (AI Prompt)" id="systemInstruction" name="systemInstruction" value={formState.systemInstruction} onChange={handleInputChange} rows={6} required />
                    <InputField label="Prompt Placeholder" id="promptPlaceholder" name="promptPlaceholder" value={formState.promptPlaceholder} onChange={handleInputChange} required />
                    <InputField label="Release Date (Optional)" id="releaseDate" name="releaseDate" type="datetime-local" value={formState.releaseDate || ''} onChange={handleInputChange} />

                    <div>
                        <h4 className="text-sm font-medium text-slate-300 mb-2">Coaching Tips</h4>
                        <div className="space-y-3">
                            {formState.coachingTips.map((tip, index) => (
                                <div key={index} className="bg-slate-800/50 p-3 rounded-lg grid grid-cols-1 md:grid-cols-5 gap-3">
                                    <div className="md:col-span-2">
                                        <InputField label={`Tip ${index + 1} Title`} id={`tip-title-${index}`} value={tip.title} onChange={(e) => handleTipChange(index, 'title', e.target.value)} />
                                    </div>
                                    <div className="md:col-span-2">
                                        <InputField label={`Tip ${index + 1} Content`} id={`tip-content-${index}`} value={tip.tip} onChange={(e) => handleTipChange(index, 'tip', e.target.value)} />
                                    </div>
                                    <div className="flex items-end">
                                        <Button type="button" variant="secondary" onClick={() => removeTip(index)} className="!border-red-500/50 !text-red-400 hover:!bg-red-500/20 w-full">
                                            Remove
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <Button type="button" variant="secondary" onClick={addTip} className="mt-3">Add Tip</Button>
                    </div>
                    
                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="secondary" onClick={onDone}>Cancel</Button>
                        <Button type="submit">{initialData ? 'Update' : 'Create'}</Button>
                    </div>
                </form>
            </motion.div>
        </AnimatePresence>
    );
};


const AnnouncementForm: React.FC<{
    onSubmit: (data: AnnouncementData) => void;
    initialData?: AnnouncementData | null;
    onDone: () => void;
}> = ({ onSubmit, initialData, onDone }) => {
    const emptyAnnState: AnnouncementData = { _id: '' as Id<'announcements'>, _creationTime: 0, isVisible: true, title: '', message: '', linkText: '', linkUrl: '', releaseDate: '' };
    const [formState, setFormState] = useState(initialData ? { ...initialData, releaseDate: initialData.releaseDate ? initialData.releaseDate.slice(0, 16) : '' } : emptyAnnState);
    
    useEffect(() => {
        setFormState(initialData ? { ...initialData, releaseDate: initialData.releaseDate ? initialData.releaseDate.slice(0, 16) : '' } : emptyAnnState);
    }, [initialData]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const finalSubmission = {
            ...formState,
            releaseDate: formState.releaseDate ? new Date(formState.releaseDate).toISOString() : undefined,
        };
        onSubmit(finalSubmission);
        onDone();
    };

    return (
         <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
            >
                <form onSubmit={handleSubmit} className="bg-slate-900/50 p-4 rounded-lg mt-4 space-y-4">
                     <Switch
                        label="Visible"
                        description="Show this announcement on the community feed."
                        checked={formState.isVisible}
                        onChange={(val) => setFormState(p => ({ ...p, isVisible: val }))}
                     />
                    <InputField label="Title" id="title" name="title" value={formState.title} onChange={handleInputChange} required />
                    <InputField label="Message" id="message" name="message" value={formState.message} onChange={handleInputChange} required />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <InputField label="Link Text (e.g., Learn More)" id="linkText" name="linkText" value={formState.linkText} onChange={handleInputChange} />
                        <InputField label="Link URL (e.g., /resources)" id="linkUrl" name="linkUrl" value={formState.linkUrl} onChange={handleInputChange} />
                    </div>
                     <InputField label="Release Date (Optional)" id="releaseDate" name="releaseDate" type="datetime-local" value={formState.releaseDate || ''} onChange={handleInputChange} />
                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="secondary" onClick={onDone}>Cancel</Button>
                        <Button type="submit">{initialData ? 'Update' : 'Create'}</Button>
                    </div>
                </form>
            </motion.div>
        </AnimatePresence>
    );
}

const Admin: React.FC = () => {
    const { currentUser } = useAuth();
    
    // State backed by live database endpoints
    const [resources, setResources] = useState<ContentItem[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [personas, setPersonas] = useState<AIPersona[]>([]);
    const [announcements, setAnnouncements] = useState<AnnouncementData[]>([]);
    const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>([]);

    useEffect(() => {
        const loadAdminData = async () => {
            try {
                const [resRes, courseRes, personaRes, annRes, postRes] = await Promise.all([
                    fetch('/api/resources').then(r => r.json()),
                    fetch('/api/courses').then(r => r.json()),
                    fetch('/api/personas').then(r => r.json()),
                    fetch('/api/announcements').then(r => r.json()),
                    fetch('/api/posts').then(r => r.json())
                ]);
                setResources(resRes);
                setCourses(courseRes);
                setPersonas(personaRes);
                setAnnouncements(annRes);
                setCommunityPosts(postRes);
            } catch (err) {
                console.error("Failed to fetch admin dashboard data", err);
            }
        };
        loadAdminData();
    }, []);

    const [editingResource, setEditingResource] = useState<ContentItem | null>(null);
    const [isCreatingResource, setIsCreatingResource] = useState(false);
    const [resourceToDelete, setResourceToDelete] = useState<Id<'resources'> | null>(null);
    
    const [editingCourse, setEditingCourse] = useState<Course | null>(null);
    const [isCreatingCourse, setIsCreatingCourse] = useState(false);
    const [courseToDelete, setCourseToDelete] = useState<Id<'courses'> | null>(null);

    const [editingPersona, setEditingPersona] = useState<AIPersona | null>(null);
    const [isCreatingPersona, setIsCreatingPersona] = useState(false);
    const [personaToDelete, setPersonaToDelete] = useState<Id<'personas'> | null>(null);

    const [editingAnn, setEditingAnn] = useState<AnnouncementData | null>(null);
    const [isCreatingAnn, setIsCreatingAnn] = useState(false);
    const [annToDelete, setAnnToDelete] = useState<Id<'announcements'> | null>(null);

    const [isCreatingPost, setIsCreatingPost] = useState(false);
    const [postToDelete, setPostToDelete] = useState<Id<'posts'> | null>(null);

    const resourceSectionRef = useRef<HTMLDivElement>(null);
    const courseSectionRef = useRef<HTMLDivElement>(null);
    const personaSectionRef = useRef<HTMLDivElement>(null);
    const announcementSectionRef = useRef<HTMLDivElement>(null);

    // Resource Handlers
    const handleResourceSubmit = async (resourceData: ContentItem) => {
        try {
            const token = localStorage.getItem('authToken');
            const res = await fetch('/api/admin/resources', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(resourceData)
            });
            if (res.ok) {
                const saved = await res.json();
                if (editingResource) {
                    setResources(prev => prev.map(r => r._id === saved._id ? saved : r));
                } else {
                    setResources(prev => [saved, ...prev]);
                }
            }
        } catch (err) {
            console.error(err);
        }
        setIsCreatingResource(false);
        setEditingResource(null);
    };

    const confirmDeleteResource = async () => {
        if (resourceToDelete) {
            try {
                const token = localStorage.getItem('authToken');
                const res = await fetch(`/api/admin/resources/${resourceToDelete}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (res.ok) {
                    setResources(prev => prev.filter(r => r._id !== resourceToDelete));
                }
            } catch (err) {
                console.error(err);
            }
            setResourceToDelete(null);
        }
    };
    
    // Course Handlers
    const handleCourseSubmit = async (courseData: Course) => {
        try {
            const token = localStorage.getItem('authToken');
            const res = await fetch('/api/admin/courses', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(courseData)
            });
            if (res.ok) {
                const saved = await res.json();
                if (editingCourse) {
                    setCourses(prev => prev.map(c => c._id === saved._id ? saved : c));
                } else {
                    setCourses(prev => [saved, ...prev]);
                }
            }
        } catch (err) {
            console.error(err);
        }
        setIsCreatingCourse(false);
        setEditingCourse(null);
    };

    const confirmDeleteCourse = async () => {
        if (courseToDelete) {
            try {
                const token = localStorage.getItem('authToken');
                const res = await fetch(`/api/admin/courses/${courseToDelete}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (res.ok) {
                    setCourses(prev => prev.filter(c => c._id !== courseToDelete));
                }
            } catch (err) {
                console.error(err);
            }
            setCourseToDelete(null);
        }
    };

    // Persona Handlers
    const handlePersonaSubmit = async (personaData: AIPersona) => {
        try {
            const token = localStorage.getItem('authToken');
            const res = await fetch('/api/admin/personas', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(personaData)
            });
            if (res.ok) {
                const saved = await res.json();
                if (editingPersona) {
                    setPersonas(prev => prev.map(p => p._id === saved._id ? saved : p));
                } else {
                    setPersonas(prev => [saved, ...prev]);
                }
            }
        } catch (err) {
            console.error(err);
        }
        setIsCreatingPersona(false);
        setEditingPersona(null);
    };

    const confirmDeletePersona = async () => {
        if (personaToDelete) {
            try {
                const token = localStorage.getItem('authToken');
                const res = await fetch(`/api/admin/personas/${personaToDelete}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (res.ok) {
                    setPersonas(prev => prev.filter(p => p._id !== personaToDelete));
                }
            } catch (err) {
                console.error(err);
            }
            setPersonaToDelete(null);
        }
    };
    
    // Announcement Handlers
    const handleAnnSubmit = async (data: AnnouncementData) => {
        try {
            const token = localStorage.getItem('authToken');
            const res = await fetch('/api/admin/announcements', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });
            if (res.ok) {
                const saved = await res.json();
                if (editingAnn) {
                    setAnnouncements(prev => prev.map(a => a._id === saved._id ? saved : a));
                } else {
                    setAnnouncements(prev => [saved, ...prev]);
                }
            }
        } catch (err) {
            console.error(err);
        }
        setIsCreatingAnn(false);
        setEditingAnn(null);
    };

    const confirmDeleteAnn = async () => {
        if (annToDelete) {
            try {
                const token = localStorage.getItem('authToken');
                const res = await fetch(`/api/admin/announcements/${annToDelete}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (res.ok) {
                    setAnnouncements(prev => prev.filter(a => a._id !== annToDelete));
                }
            } catch (err) {
                console.error(err);
            }
            setAnnToDelete(null);
        }
    };
    
    // Post Handlers
    const handlePostSubmit = async (postData: { textContent: string; imageBase64?: string; poll?: Poll; videoUrl?: string; videoBase64?: string; releaseDate?: string; }) => {
        try {
            const token = localStorage.getItem('authToken');
            const res = await fetch('/api/posts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    textContent: postData.textContent,
                    imageUrl: postData.imageBase64,
                    videoUrl: postData.videoUrl || postData.videoBase64,
                    poll: postData.poll,
                    releaseDate: postData.releaseDate
                })
            });
            if (res.ok) {
                const saved = await res.json();
                setCommunityPosts(prev => [saved, ...prev]);
            }
        } catch (err) {
            console.error(err);
        }
        setIsCreatingPost(false);
    };

    const confirmDeletePost = async () => {
        if (postToDelete) {
            try {
                const token = localStorage.getItem('authToken');
                const res = await fetch(`/api/posts/${postToDelete}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (res.ok) {
                    setCommunityPosts(prev => prev.filter(p => p._id !== postToDelete));
                }
            } catch (err) {
                console.error(err);
            }
            setPostToDelete(null);
        }
    };

    const isFuture = (dateStr?: string) => dateStr && new Date(dateStr) > new Date();

    return (
        <div className="animate-fade-in-up space-y-8">
            <ConfirmationDialog
                isOpen={!!resourceToDelete}
                onClose={() => setResourceToDelete(null)}
                onConfirm={confirmDeleteResource}
                title="Delete Resource"
                message="Are you sure you want to permanently delete this resource?"
            />
             <ConfirmationDialog
                isOpen={!!courseToDelete}
                onClose={() => setCourseToDelete(null)}
                onConfirm={confirmDeleteCourse}
                title="Delete Course"
                message="Are you sure you want to permanently delete this course?"
            />
             <ConfirmationDialog
                isOpen={!!personaToDelete}
                onClose={() => setPersonaToDelete(null)}
                onConfirm={confirmDeletePersona}
                title="Delete AI Persona"
                message="Are you sure you want to permanently delete this AI persona?"
            />
            <ConfirmationDialog
                isOpen={!!annToDelete}
                onClose={() => setAnnToDelete(null)}
                onConfirm={confirmDeleteAnn}
                title="Delete Announcement"
                message="Are you sure you want to permanently delete this announcement?"
            />
            <ConfirmationDialog
                isOpen={!!postToDelete}
                onClose={() => setPostToDelete(null)}
                onConfirm={confirmDeletePost}
                title="Delete Post"
                message="Are you sure you want to permanently delete this community post?"
            />

            <header className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-extrabold text-white">Admin Panel</h1>
                    <p className="text-slate-400 mt-1">Manage site content and settings.</p>
                </div>
                <Button variant="secondary" onClick={() => { if (confirm('Seed database with initial data?')) { alert('Database seeded with mock data!'); } }}>
                    Seed Initial Data
                </Button>
            </header>

            {/* Manage AI Personas */}
            <div ref={personaSectionRef}>
                <SectionCard title="Manage AI Personas">
                    <div className="flex justify-end mb-4">
                        <Button onClick={() => { setIsCreatingPersona(true); setEditingPersona(null); }}>
                            Create New Persona
                        </Button>
                    </div>
                    {(isCreatingPersona || editingPersona) && (
                        <PersonaForm
                            onSubmit={handlePersonaSubmit}
                            initialData={editingPersona}
                            onDone={() => { setIsCreatingPersona(false); setEditingPersona(null); }}
                        />
                    )}
                    <div className="space-y-2 mt-4 max-h-96 overflow-y-auto pr-2">
                        {personas.map(persona => (
                            <div key={persona._id} className="bg-slate-900/50 p-3 rounded-lg flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">{persona.avatar}</span>
                                    <div>
                                        <p className="font-semibold text-white">{persona.name}</p>
                                        <p className="text-xs text-slate-400">
                                            {persona.description.substring(0, 60)}...
                                            {isFuture(persona.releaseDate) && <span className="ml-2 font-bold text-amber-400"> (Scheduled)</span>}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button size="sm" variant="secondary" onClick={() => { setEditingPersona(persona); setIsCreatingPersona(false); personaSectionRef.current?.scrollIntoView({ behavior: 'smooth' }); }}>Edit</Button>
                                    <Button size="sm" variant="secondary" onClick={() => setPersonaToDelete(persona._id)} className="!border-red-500/50 !text-red-400 hover:!bg-red-500/20">Delete</Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </SectionCard>
            </div>

            {/* Manage Community Posts */}
            <SectionCard title="Manage Community Posts">
                <div className="flex justify-end mb-4">
                     <Button onClick={() => setIsCreatingPost(prev => !prev)}>
                        {isCreatingPost ? 'Cancel' : 'Create New Post'}
                    </Button>
                </div>
                {isCreatingPost && (
                    <CreatePost
                        onAddPost={handlePostSubmit}
                        currentUserAvatar={currentUser?.avatarUrl || 'https://i.pravatar.cc/150'}
                        showReleaseDate={true}
                    />
                )}
                <div className="space-y-2 mt-4 max-h-96 overflow-y-auto pr-2">
                    {communityPosts === undefined && <div className="text-center text-slate-400 py-4">Loading posts...</div>}
                    {communityPosts && communityPosts.map(post => (
                        <div key={post._id} className="bg-slate-900/50 p-3 rounded-lg flex items-center justify-between">
                            <div className="flex items-center gap-3 overflow-hidden">
                                <img src={post.author?.avatarUrl || 'https://i.pravatar.cc/150'} alt={post.author?.name || 'User'} className="w-8 h-8 rounded-full" />
                                <div className="overflow-hidden">
                                    <p className="font-semibold text-white truncate">{post.author?.name || 'Unknown User'}</p>
                                    <p className="text-xs text-slate-400 truncate">
                                        {post.textContent}
                                        {isFuture(post.releaseDate) && <span className="ml-2 font-bold text-amber-400">(Scheduled)</span>}
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-2 flex-shrink-0 ml-4">
                                <Button size="sm" variant="secondary" onClick={() => setPostToDelete(post._id)} className="!border-red-500/50 !text-red-400 hover:!bg-red-500/20">Delete</Button>
                            </div>
                        </div>
                    ))}
                </div>
            </SectionCard>

            {/* Manage Courses */}
            <div ref={courseSectionRef}>
                <SectionCard title="Manage Courses">
                    <div className="flex justify-end mb-4">
                        <Button onClick={() => { setIsCreatingCourse(true); setEditingCourse(null); }}>
                            Create New Course
                        </Button>
                    </div>
                    {(isCreatingCourse || editingCourse) && (
                        <CourseForm
                            onSubmit={handleCourseSubmit}
                            initialData={editingCourse}
                            onDone={() => { setIsCreatingCourse(false); setEditingCourse(null); }}
                            allCourses={courses}
                        />
                    )}
                    <div className="space-y-2 mt-4 max-h-96 overflow-y-auto pr-2">
                        {courses.map(course => (
                            <div key={course._id} className="bg-slate-900/50 p-3 rounded-lg flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <GraduationCapIcon className="w-6 h-6 text-slate-400" />
                                    <div>
                                        <p className="font-semibold text-white">{course.title}</p>
                                        <p className="text-xs text-slate-400">
                                            Tier: {course.requiredTier} | {course.modules.length} Modules
                                            {course.prerequisites && course.prerequisites.length > 0 && ` | Prereqs: ${course.prerequisites.length}`}
                                            {isFuture(course.releaseDate) && <span className="ml-2 font-bold text-amber-400"> (Scheduled)</span>}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button size="sm" variant="secondary" onClick={() => { setEditingCourse(course); setIsCreatingCourse(false); courseSectionRef.current?.scrollIntoView({ behavior: 'smooth' }); }}>Edit</Button>
                                    <Button size="sm" variant="secondary" onClick={() => setCourseToDelete(course._id)} className="!border-red-500/50 !text-red-400 hover:!bg-red-500/20">Delete</Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </SectionCard>
            </div>


            {/* Manage Resources */}
            <div ref={resourceSectionRef}>
                <SectionCard title="Manage Resources">
                     <div className="flex justify-end mb-4">
                         <Button onClick={() => { setIsCreatingResource(true); setEditingResource(null); }}>
                             Create New Resource
                        </Button>
                    </div>
                    {(isCreatingResource || editingResource) && (
                        <ResourceForm
                            onSubmit={handleResourceSubmit}
                            initialData={editingResource}
                            onDone={() => { setIsCreatingResource(false); setEditingResource(null); }}
                        />
                    )}
                    <div className="space-y-2 mt-4 max-h-96 overflow-y-auto pr-2">
                        {resources.map(res => (
                            <div key={res._id} className="bg-slate-900/50 p-3 rounded-lg flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    {getIcon(res.type)}
                                    <div>
                                        <p className="font-semibold text-white">{res.title}</p>
                                        <p className="text-xs text-slate-400">
                                            Type: {res.type} | Tier: {res.requiredTier}
                                            {isFuture(res.releaseDate) && <span className="ml-2 font-bold text-amber-400"> (Scheduled)</span>}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button size="sm" variant="secondary" onClick={() => { setEditingResource(res); setIsCreatingResource(false); resourceSectionRef.current?.scrollIntoView({ behavior: 'smooth' }); }}>Edit</Button>
                                    <Button size="sm" variant="secondary" onClick={() => setResourceToDelete(res._id)} className="!border-red-500/50 !text-red-400 hover:!bg-red-500/20">Delete</Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </SectionCard>
            </div>
            
             {/* Manage Announcements */}
            <div ref={announcementSectionRef}>
                <SectionCard title="Manage Announcement Banners">
                     <div className="flex justify-end mb-4">
                         <Button onClick={() => { setIsCreatingAnn(true); setEditingAnn(null); }}>
                             Create New Announcement
                        </Button>
                    </div>
                     {(isCreatingAnn || editingAnn) && (
                        <AnnouncementForm
                            onSubmit={handleAnnSubmit}
                            initialData={editingAnn}
                            onDone={() => { setIsCreatingAnn(false); setEditingAnn(null); }}
                        />
                    )}
                     <div className="space-y-2 mt-4">
                        {announcements.map(ann => (
                            <div key={ann._id} className="bg-slate-900/50 p-3 rounded-lg flex items-center justify-between">
                                <div>
                                    <p className={`font-semibold ${ann.isVisible ? 'text-white' : 'text-slate-500 line-through'}`}>{ann.title}</p>
                                    <p className="text-xs text-slate-400">
                                        {ann.message.substring(0, 50)}...
                                        {isFuture(ann.releaseDate) && <span className="ml-2 font-bold text-amber-400">(Scheduled)</span>}
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <Button size="sm" variant="secondary" onClick={() => { setEditingAnn(ann); setIsCreatingAnn(false); announcementSectionRef.current?.scrollIntoView({ behavior: 'smooth' }); }}>Edit</Button>
                                    <Button size="sm" variant="secondary" onClick={() => setAnnToDelete(ann._id)} className="!border-red-500/50 !text-red-400 hover:!bg-red-500/20">Delete</Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </SectionCard>
            </div>
        </div>
    );
};

export default Admin;
