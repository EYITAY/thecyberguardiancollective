import React, { useRef, useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import * as htmlToImage from 'html-to-image';
import qrcode from 'qrcode';
import { Course } from '../types';
import { DownloadIcon, GuardianShieldIcon } from '../constants/icons';
import Button from './Button';
import useCourseProgress from '../hooks/useCourseProgress';
import { useAuth } from './AIAssistant';

const generateCertificateId = (userId: string, courseId: string) => {
    const hashCode = (s: string) => s.split('').reduce((a, b) => (((a << 5) - a) + b.charCodeAt(0)) | 0, 0);
    const uniqueNumber = Math.abs(hashCode(`${userId}-${courseId}`));
    return `CG-${String(uniqueNumber).padStart(8, '0')}`;
};

const Certificate: React.FC<{ courses: Course[] }> = ({ courses }) => {
    const { currentUser: user } = useAuth();
    const { courseId } = useParams<{ courseId: string }>();
    const course = courses.find(c => c._id === courseId || c.id === courseId);
    const { hasCertificate, getCourseProgress } = useCourseProgress();
    const certificateRef = useRef<HTMLDivElement>(null);
    const [qrCodeUrl, setQrCodeUrl] = useState('');

    useEffect(() => {
        if (user && course) {
            const userId = user._id || user.id;
            const cid = course._id || course.id;
            const certificateId = generateCertificateId(userId, cid);
            const verificationPath = `/verify/${certificateId}`;
            // The QR code needs the full URL including the hash for the HashRouter to work correctly when scanned
            const verificationUrlForQrCode = `${window.location.origin}${window.location.pathname}#${verificationPath}`;
            
            qrcode.toDataURL(verificationUrlForQrCode, { width: 128, margin: 1, errorCorrectionLevel: 'H' }, (err, url) => {
                if (err) {
                    console.error('QR Code generation failed:', err);
                } else {
                    setQrCodeUrl(url);
                }
            });
        }
    }, [user, course]);

    if (!user) {
        return null; 
    }

    if (!course) {
        return <div className="text-center text-white p-10">Course not found.</div>;
    }

    const currentCourseId = (course._id || course.id) as any;
    if (!hasCertificate(currentCourseId)) {
         return (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                <h1 className="text-2xl font-bold mb-4 text-white">Certificate Not Yet Earned</h1>
                <p className="text-slate-400 mb-6 max-w-md">You must complete all modules and pass all quizzes in this course to earn the certificate.</p>
                <Button as={Link} to={`/courses/${courseId}`}>Return to Course</Button>
            </div>
        );
    }
    
    const courseProgress = getCourseProgress(currentCourseId);
    const completionDate = courseProgress.completionDate 
        ? new Date(courseProgress.completionDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }); // Fallback to current date
        
    const certificateId = generateCertificateId(user._id || user.id, currentCourseId);
    const verificationPath = `/verify/${certificateId}`;


    const handleDownload = () => {
        if (certificateRef.current) {
            htmlToImage.toPng(certificateRef.current, { cacheBust: true, pixelRatio: 2, backgroundColor: '#ffffff' })
                .then((dataUrl) => {
                    const link = document.createElement('a');
                    link.download = `CGC_Certificate_${course.title.replace(/\s+/g, '_')}.png`;
                    link.href = dataUrl;
                    link.click();
                })
                .catch((err) => {
                    console.error('Failed to download certificate image.', err);
                    alert('Sorry, there was an error downloading your certificate.');
                });
        }
    };

    return (
        <div className="bg-slate-200 flex flex-col items-center justify-center p-4 sm:p-8 printable-area">
            <div 
                ref={certificateRef}
                className="bg-white text-brand-navy w-full max-w-5xl aspect-[11/8.5] p-10 sm:p-12 md:p-14 relative flex flex-col shadow-2xl"
                style={{ fontFamily: "'Inter', sans-serif" }}
            >
                {/* Corner decorations */}
                <div className="absolute top-4 left-4 w-16 h-16 border-t-2 border-l-2 border-teal-500 rounded-tl-lg"></div>
                <div className="absolute bottom-4 left-4 w-16 h-16 border-b-2 border-l-2 border-teal-500 rounded-bl-lg"></div>
                <div className="absolute bottom-4 right-4 w-16 h-16 border-b-2 border-r-2 border-teal-500 rounded-br-lg"></div>

                {/* QR Code Verification */}
                <a href={`#${verificationPath}`} target="_blank" rel="noopener noreferrer" className="absolute top-8 right-8 text-center z-20 no-underline hover:opacity-80 transition-opacity">
                    {qrCodeUrl && <img src={qrCodeUrl} alt="Verification QR Code" className="w-20 h-20 mx-auto" />}
                    <p className="text-xs text-slate-500 font-semibold mt-1">Verify</p>
                </a>
                
                {/* Main Content */}
                <div className="flex-grow flex flex-col items-center justify-center text-center z-10 -mt-8">
                    <div className="flex items-center justify-center gap-3 mb-6">
                        <GuardianShieldIcon className="w-8 h-8 text-teal-600" />
                        <span className="text-lg font-semibold uppercase tracking-wider text-slate-600">The Cyber Guardian Collective</span>
                    </div>

                    <p className="text-teal-600 font-semibold uppercase tracking-wider text-sm sm:text-base mt-2">Certificate of completion</p>
                    <p className="text-slate-600 mt-8 text-sm sm:text-base">This is to certify that</p>
                    <p className="font-cursive text-5xl sm:text-6xl md:text-7xl text-amber-500 my-2 px-4">
                        {user.name}
                    </p>
                    <div className="w-64 h-px bg-amber-400 my-2"></div>

                    <p className="text-slate-600 mt-4 text-sm sm:text-base">has successfully completed the course</p>
                    
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-brand-navy mt-2 max-w-3xl">{course.title}</h2>
                </div>

                {/* Footer Section */}
                <div className="w-full pt-8 mt-auto z-10">
                    <div className="flex flex-col sm:flex-row justify-between items-center text-center gap-8 sm:gap-4">
                        {/* Signatory 1 */}
                        <div className="flex-1 flex flex-col items-center">
                            <p className="font-cursive text-2xl text-brand-navy h-10 flex items-end justify-center">Ben Carter</p>
                            <hr className="my-1 border-slate-300 w-1/2"/>
                            <p className="text-sm font-bold text-brand-navy">Ben Carter</p>
                            <p className="text-xs text-slate-500">Cybersecurity Analyst & Parent</p>
                        </div>
                        {/* Date */}
                        <div className="flex-1 flex flex-col items-center">
                            <p className="text-lg font-bold h-10 flex items-end justify-center text-brand-navy">{completionDate}</p>
                            <hr className="my-1 border-slate-300 w-1/2"/>
                            <p className="text-xs text-slate-500 uppercase tracking-wider">Date of Completion</p>
                        </div>
                        {/* Signatory 2 */}
                        <div className="flex-1 flex flex-col items-center">
                             <p className="font-cursive text-2xl text-brand-navy h-10 flex items-end justify-center">Elena Rodríguez</p>
                            <hr className="my-1 border-slate-300 w-1/2"/>
                            <p className="text-sm font-bold text-brand-navy">Elena Rodríguez</p>
                            <p className="text-xs text-slate-500">Founder & Community Admin</p>
                        </div>
                    </div>
                </div>
                
                 {/* Certificate ID footer */}
                 <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center text-[10px] text-slate-500 z-10 w-full px-4">
                     <p className="whitespace-nowrap">Certificate ID: {certificateId} | © 2025 The Cyber Guardian Collective. A Collective of CyberPlanet LLC.</p>
                </div>
            </div>

             <div className="mt-8 flex gap-4 no-print">
                <Button onClick={handleDownload}>
                    <DownloadIcon className="w-5 h-5 mr-2" />
                    Download
                </Button>
                <Button as={Link} to={`/courses/${courseId}`} variant="secondary">
                    Back to Course
                </Button>
            </div>
        </div>
    );
};

export default Certificate;