import React, { useState, useRef } from 'react';
import { Poll } from '../types';
import { PhotoIcon, PollIcon, TextIcon, XIcon, VideoIcon, CloudArrowUpIcon } from '../constants/icons';

interface CreatePostProps {
  onAddPost: (postData: { textContent: string; imageBase64?: string; poll?: Poll; videoUrl?: string; videoBase64?: string; releaseDate?: string; }) => void;
  currentUserAvatar: string;
  showReleaseDate?: boolean;
}

type PostType = 'text' | 'photo' | 'poll' | 'video';

const PostTypeButton: React.FC<{
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-semibold rounded-md transition-colors ${
      isActive ? 'bg-brand-primary text-brand-navy' : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
    }`}
    aria-pressed={isActive}
  >
    {icon}
    {label}
  </button>
);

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


const CreatePost: React.FC<CreatePostProps> = ({ onAddPost, currentUserAvatar, showReleaseDate = false }) => {
  const [postType, setPostType] = useState<PostType>('text');
  const [textContent, setTextContent] = useState('');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [videoBase64, setVideoBase64] = useState<string | null>(null);
  const [videoUploadType, setVideoUploadType] = useState<'url' | 'file'>('url');
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);
  const [releaseDate, setReleaseDate] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoFileInputRef = useRef<HTMLInputElement>(null);

  const resetState = () => {
    setTextContent('');
    setImageBase64(null);
    setVideoUrl('');
    setVideoBase64(null);
    setVideoUploadType('url');
    setPollQuestion('');
    setPollOptions(['', '']);
    setReleaseDate('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (videoFileInputRef.current) videoFileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textContent.trim()) return;

    let postData: { textContent: string; imageBase64?: string; poll?: Poll; videoUrl?: string; videoBase64?: string; releaseDate?: string; } = {
      textContent: textContent.trim(),
      releaseDate: releaseDate ? new Date(releaseDate).toISOString() : undefined,
    };

    if (postType === 'photo' && imageBase64) {
      postData.imageBase64 = imageBase64;
    }
    
    if (postType === 'video') {
      if (videoUploadType === 'url' && videoUrl.trim()) {
        postData.videoUrl = videoUrl.trim();
      } else if (videoUploadType === 'file' && videoBase64) {
        postData.videoBase64 = videoBase64;
      }
    }

    if (postType === 'poll' && pollQuestion.trim() && pollOptions.every(opt => opt.trim())) {
      postData.poll = {
        question: pollQuestion.trim(),
        options: pollOptions.map(opt => ({
          id: `opt-${Date.now()}-${Math.random()}`,
          text: opt.trim(),
          voterIds: [],
        })),
      };
    }
    
    onAddPost(postData);
    resetState();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) {
        alert("This image file exceeds the 4MB limit. Vercel's serverless platform limits file uploads to under 4.5MB. Please upload a smaller image.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) {
        alert("This video file exceeds the 4MB limit. Vercel's serverless platform limits file uploads to under 4.5MB. Please upload a smaller video.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setVideoBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddOption = () => {
    if (pollOptions.length < 5) { // Limit options
        setPollOptions([...pollOptions, '']);
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...pollOptions];
    newOptions[index] = value;
    setPollOptions(newOptions);
  };
  
  const handleRemoveOption = (index: number) => {
    if (pollOptions.length > 2) { // Minimum 2 options
        setPollOptions(pollOptions.filter((_, i) => i !== index));
    }
  };

  const isPostDisabled = !textContent.trim() || 
    (postType === 'photo' && !imageBase64) ||
    (postType === 'video' && ((videoUploadType === 'url' && !videoUrl.trim()) || (videoUploadType === 'file' && !videoBase64))) ||
    (postType === 'poll' && (!pollQuestion.trim() || pollOptions.length < 2 || pollOptions.some(opt => !opt.trim())));

  return (
    <div className="bg-brand-light-bg border border-brand-border rounded-lg p-4 mb-6 shadow-md">
      <form onSubmit={handleSubmit}>
        <div className="flex items-start space-x-3">
          <img src={currentUserAvatar} alt="Your avatar" className="w-11 h-11 rounded-full object-cover flex-shrink-0" />
          <textarea
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            placeholder="What's on your mind?"
            className="w-full bg-slate-700 border border-slate-600 rounded-lg p-3 text-base text-white placeholder-gray-400 focus:ring-2 focus:ring-brand-primary focus:outline-none transition resize-y"
            rows={3}
            aria-label="Create a new post"
            required
          />
        </div>
        
        <div className="mt-4">
            <div className="flex gap-2 mb-4">
                <PostTypeButton label="Text" icon={<TextIcon className="w-5 h-5"/>} isActive={postType === 'text'} onClick={() => setPostType('text')} />
                <PostTypeButton label="Photo" icon={<PhotoIcon className="w-5 h-5"/>} isActive={postType === 'photo'} onClick={() => setPostType('photo')} />
                <PostTypeButton label="Video" icon={<VideoIcon className="w-5 h-5"/>} isActive={postType === 'video'} onClick={() => setPostType('video')} />
                <PostTypeButton label="Poll" icon={<PollIcon className="w-5 h-5"/>} isActive={postType === 'poll'} onClick={() => setPostType('poll')} />
            </div>

            {postType === 'photo' && (
                <div className="p-3 bg-slate-700/50 rounded-lg">
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                    {!imageBase64 ? (
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="w-full border-2 border-dashed border-slate-500 hover:border-brand-primary text-slate-300 hover:text-white rounded-lg p-6 flex flex-col items-center justify-center transition">
                            <CloudArrowUpIcon className="w-8 h-8 mb-2" />
                            <span className="font-semibold">Upload a photo</span>
                        </button>
                    ) : (
                        <div className="relative">
                            <img src={imageBase64} alt="Preview" className="w-full max-h-60 object-contain rounded-lg" />
                            <button type="button" onClick={() => setImageBase64(null)} className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1.5 hover:bg-black" aria-label="Remove image">
                                <XIcon className="w-5 h-5" />
                            </button>
                        </div>
                    )}
                </div>
            )}
            
            {postType === 'video' && (
                <div className="p-3 bg-slate-700/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-3 bg-slate-800/50 p-1 rounded-lg">
                        <SubOptionButton label="Paste URL" isActive={videoUploadType === 'url'} onClick={() => setVideoUploadType('url')} />
                        <SubOptionButton label="Upload File" isActive={videoUploadType === 'file'} onClick={() => setVideoUploadType('file')} />
                    </div>
            
                    {videoUploadType === 'url' ? (
                         <input
                            type="url"
                            value={videoUrl}
                            onChange={(e) => setVideoUrl(e.target.value)}
                            placeholder="Paste a video URL (e.g., YouTube)"
                            className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-sm text-white placeholder-gray-400 focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
                        />
                    ) : (
                        <div>
                            <input type="file" ref={videoFileInputRef} onChange={handleVideoFileChange} accept="video/*" className="hidden" />
                            {!videoBase64 ? (
                                <button type="button" onClick={() => videoFileInputRef.current?.click()} className="w-full border-2 border-dashed border-slate-500 hover:border-brand-primary text-slate-300 hover:text-white rounded-lg p-6 flex flex-col items-center justify-center transition">
                                    <CloudArrowUpIcon className="w-8 h-8 mb-2" />
                                    <span className="font-semibold">Upload a video</span>
                                </button>
                            ) : (
                                <div className="relative">
                                    <video src={videoBase64} controls className="w-full max-h-60 object-contain rounded-lg bg-black" />
                                    <button type="button" onClick={() => setVideoBase64(null)} className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1.5 hover:bg-black" aria-label="Remove video">
                                        <XIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {postType === 'poll' && (
                <div className="p-3 bg-slate-700/50 rounded-lg space-y-3">
                    <input type="text" value={pollQuestion} onChange={(e) => setPollQuestion(e.target.value)} placeholder="Poll question" className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-sm text-white placeholder-gray-400 focus:ring-2 focus:ring-brand-primary focus:outline-none transition" required />
                    {pollOptions.map((option, index) => (
                         <div key={index} className="flex items-center gap-2">
                             <input type="text" value={option} onChange={(e) => handleOptionChange(index, e.target.value)} placeholder={`Option ${index + 1}`} className="flex-1 bg-slate-700 border border-slate-600 rounded-lg p-2 text-sm text-white placeholder-gray-400 focus:ring-2 focus:ring-brand-primary focus:outline-none transition" required />
                             <button type="button" onClick={() => handleRemoveOption(index)} disabled={pollOptions.length <= 2} className="p-1 text-slate-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed">
                                 <XIcon className="w-5 h-5" />
                             </button>
                         </div>
                    ))}
                    <button type="button" onClick={handleAddOption} disabled={pollOptions.length >= 5} className="text-sm font-semibold text-brand-primary hover:underline disabled:opacity-50 disabled:cursor-not-allowed">Add option</button>
                </div>
            )}
        </div>
        
        {showReleaseDate && (
            <div className="mt-4">
                <label htmlFor="releaseDate" className="block text-sm font-medium text-slate-300 mb-1">Schedule Release (Optional)</label>
                <input
                    type="datetime-local"
                    id="releaseDate"
                    name="releaseDate"
                    value={releaseDate}
                    onChange={(e) => setReleaseDate(e.target.value)}
                    className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-sm text-white"
                />
            </div>
        )}

        <div className="flex justify-end mt-4">
          <button
            type="submit"
            disabled={isPostDisabled}
            className="px-5 py-2 text-sm font-semibold text-brand-navy bg-brand-primary rounded-md hover:bg-teal-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Post
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePost;