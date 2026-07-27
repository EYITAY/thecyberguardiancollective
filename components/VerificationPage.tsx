import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { mockAuthors, mockCourses } from '../data/mockData';
import { GuardianShieldIcon, CheckIcon, XIcon } from '../constants/icons';
import Button from './Button';
import { mockCertificateDatabase } from '../data/certificateData';

interface VerificationResult {
  isValid: boolean;
  userName?: string;
  courseTitle?: string;
  completionDate?: string;
}

const ResultCard: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode; color: string }> = ({
  icon,
  title,
  children,
  color,
}) => {
  const bgColor = color?.startsWith('border-') ? color.replace('border-', 'bg-') : 'bg-gray-600';
  return (
    <div className={`bg-brand-light-bg border-l-4 ${color} p-8 rounded-lg shadow-2xl w-full max-w-2xl text-center animate-fade-in-up`}>
      <div className={`w-20 h-20 mx-auto mb-4 flex items-center justify-center rounded-full ${bgColor}/20`}>
        {icon}
      </div>
      <h1 className="text-3xl font-bold text-white mb-2">{title}</h1>
      {children}
      <Button as={Link} to="/" variant="secondary" className="mt-8">
        Return to Homepage
      </Button>
    </div>
  );
};

const VerificationPage: React.FC = () => {
  const params = useParams<{ certificateId?: string }>();
  const certificateId = params?.certificateId;
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const verifyCertificate = () => {
      try {
        if (!certificateId) {
          setResult({ isValid: false });
          return;
        }

        // Look up the certificate in the large mock database
        const verificationData = mockCertificateDatabase[certificateId];
        
        if (verificationData) {
            const user = mockAuthors[verificationData.userId];
            const course = mockCourses.find(c => c.id === verificationData.courseId || c._id === verificationData.courseId);

            if (user && course) {
                 setResult({
                    isValid: true,
                    userName: user.name,
                    courseTitle: course.title,
                    completionDate: new Date(verificationData.completionDate).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                    }),
                });
            } else {
                 setResult({ isValid: false }); // User or course referenced in certificate not found in mock data
            }
        } else {
            // Check dynamic certificate verification algorithm for any registered user & course combination
            let dynamicFound = false;
            const hashCode = (s: string) => s.split('').reduce((a, b) => (((a << 5) - a) + b.charCodeAt(0)) | 0, 0);
            
            const authorsList = Object.values(mockAuthors);
            for (const u of authorsList) {
                for (const c of mockCourses) {
                    const id1 = `CG-${String(Math.abs(hashCode(`${u._id}-${c._id}`))).padStart(8, '0')}`;
                    const id2 = `CG-${String(Math.abs(hashCode(`${u.id}-${c.id}`))).padStart(8, '0')}`;
                    const id3 = `CG-${String(Math.abs(hashCode(`${u._id}-${c.id}`))).padStart(8, '0')}`;
                    const id4 = `CG-${String(Math.abs(hashCode(`${u.id}-${c._id}`))).padStart(8, '0')}`;

                    if (certificateId === id1 || certificateId === id2 || certificateId === id3 || certificateId === id4) {
                        setResult({
                            isValid: true,
                            userName: u.name,
                            courseTitle: c.title,
                            completionDate: new Date().toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                            }),
                        });
                        dynamicFound = true;
                        break;
                    }
                }
                if (dynamicFound) break;
            }

            if (!dynamicFound) {
                setResult({ isValid: false }); // Certificate ID not found in our database or dynamic hashes
            }
        }

      } catch (err: any) {
        console.error("Verification failed:", err);
        setError("An unexpected error occurred during verification.");
        setResult({ isValid: false });
      }
    };

    // Simulate loading
    const timer = setTimeout(verifyCertificate, 500);
    return () => clearTimeout(timer);
    
  }, [certificateId]);

  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
        <ResultCard icon={<XIcon className="w-12 h-12 text-red-400" />} title="Verification Error" color="border-red-500">
          <p className="text-slate-300">{error}</p>
        </ResultCard>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 text-white">
      {!result ? (
        <div className="text-center">
          <GuardianShieldIcon className="w-16 h-16 text-brand-primary/50 animate-pulse mx-auto mb-4" />
          <p className="font-semibold">Verifying Certificate...</p>
        </div>
      ) : result.isValid ? (
        <ResultCard icon={<CheckIcon className="w-12 h-12 text-green-400" />} title="Certificate Verified" color="border-green-500">
          <p className="text-slate-300">This certificate is valid and was awarded to:</p>
          <p className="text-2xl font-bold text-brand-primary my-2">{result.userName}</p>
          <p className="text-slate-300">for completing the course:</p>
          <p className="text-xl font-semibold text-white my-2">{result.courseTitle}</p>
          <p className="text-slate-400">on {result.completionDate}.</p>
        </ResultCard>
      ) : (
        <ResultCard icon={<XIcon className="w-12 h-12 text-red-400" />} title="Invalid Certificate" color="border-red-500">
          <p className="text-slate-300">
            The certificate ID <code className="bg-slate-700 px-1 rounded text-sm">{certificateId}</code> could not be verified.  
            It may be invalid or the earner has not completed the course.
          </p>
        </ResultCard>
      )}
    </div>
  );
};

export default VerificationPage;
