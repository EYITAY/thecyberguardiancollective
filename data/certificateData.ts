interface CertificateRecord {
    userId: string;
    courseId: string;
    completionDate: string; // ISO string
}

const mockUserIds = ['user-1', 'user-2', 'user-3', 'user-4', 'user-5', 'user-6', 'user-7'];
const mockCourseIds = ['course-1', 'course-2', 'course-3'];

const generateRandomDate = (start: Date, end: Date): string => {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime())).toISOString();
};

const generateMockCertificates = (count: number): Record<string, CertificateRecord> => {
    const certificates: Record<string, CertificateRecord> = {};
    const usedIds = new Set<string>();

    // Add the specific, known certificates first to ensure they exist
    const knownCertificates: Record<string, CertificateRecord> = {
        'CG-150259617': { 
            userId: 'user-1', 
            courseId: 'course-3',
            completionDate: '2025-10-18T10:00:00Z',
        },
        'CG-158223961': {
            userId: 'user-2',
            courseId: 'course-1',
            completionDate: '2025-09-05T14:30:00Z'
        }
    };

    for (const id in knownCertificates) {
        certificates[id] = knownCertificates[id];
        usedIds.add(id);
    }

    const startDate = new Date(2023, 0, 1);
    const endDate = new Date();

    for (let i = 0; i < count; i++) {
        let certificateId: string;
        // Ensure the generated ID is unique
        do {
            const randomNumber = Math.floor(Math.random() * 900000000) + 100000000;
            certificateId = `CG-${randomNumber}`;
        } while (usedIds.has(certificateId));
        
        usedIds.add(certificateId);

        const randomUserId = mockUserIds[Math.floor(Math.random() * mockUserIds.length)];
        const randomCourseId = mockCourseIds[Math.floor(Math.random() * mockCourseIds.length)];
        const randomCompletionDate = generateRandomDate(startDate, endDate);

        certificates[certificateId] = {
            userId: randomUserId,
            courseId: randomCourseId,
            completionDate: randomCompletionDate,
        };
    }

    return certificates;
};

// Generate a database of 10,000 mock certificates
export const mockCertificateDatabase = generateMockCertificates(10000);
