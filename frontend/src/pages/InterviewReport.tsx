import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, RefreshCw, Share2 } from 'lucide-react';
import { interviewAPI } from '../utils/api';
import { useAppStore } from '../store';
import OverallScore from '../components/report/OverallScore';
import BodyLanguageReport from '../components/report/BodyLanguageReport';
import CommunicationReport from '../components/report/CommunicationReport';
import TechnicalReport from '../components/report/TechnicalReport';
import ResumeReport from '../components/report/ResumeReport';

const TABS = ['Overview', 'Body Language', 'Communication', 'Technical', 'Resume'] as const;
type Tab = typeof TABS[number];

export default function InterviewReport() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAppStore();

  const [activeTab, setActiveTab] = useState<Tab>('Overview');
  const [report, setReport] = useState<Record<string, unknown> | null>(null);
  const [interview, setInterview] = useState<Record<string, unknown> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchReport = async () => {
      if (!id) return;
      try {
        const [reportRes, interviewRes] = await Promise.all([
          interviewAPI.getReport(id),
          interviewAPI.getById(id),
        ]);
        setReport(reportRes.data.report);
        setInterview(interviewRes.data.interview);
      } catch (err: unknown) {
        const e = err as { response?: { data?: { message?: string } } };
        setError(e.response?.data?.message || 'Failed to load report');
      } finally {
        setIsLoading(false);
      }
    };
    fetchReport();
  }, [id]);

  const handleDownloadPDF = async () => {
    try {
      const { default: jsPDF } = await import('jspdf');
      const { default: html2canvas } = await import('html2canvas');

      if (!reportRef.current) return;

      const canvas = await html2canvas(reportRef.current, { scale: 2, backgroundColor: '#0f172a' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`interview-report-${id}.pdf`);
    } catch (err) {
      console.error('PDF download error:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-400">Generating your report...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center">
        <div className="text-center text-gray-400">
          <p>{error}</p>
          <Link to="/dashboard" className="mt-4 inline-block text-indigo-400 hover:text-indigo-300">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const sections = (report as { sections?: Record<string, unknown> })?.sections;
  const overview = sections?.overview as Record<string, unknown> | undefined;
  const bodyLanguage = sections?.bodyLanguage as Record<string, unknown> | undefined;
  const communication = sections?.communication as Record<string, unknown> | undefined;
  const technical = sections?.technical as Record<string, unknown> | undefined;
  const resumeData = (interview as { resumeId?: { extractedData?: unknown; atsScore?: unknown } } | null)?.resumeId;

  return (
    <div className="min-h-screen bg-[#0F172A] text-white">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0F172A]/95 backdrop-blur border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Dashboard
          </Link>
          <h1 className="font-semibold">Interview Report</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadPDF}
              className="flex items-center gap-2 px-3 py-2 text-sm border border-white/10 hover:border-indigo-500/40 rounded-lg transition-all"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:block">Download PDF</span>
            </button>
            <Link
              to="/interview/setup"
              className="flex items-center gap-2 px-3 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="hidden sm:block">Practice Again</span>
            </Link>
          </div>
        </div>
      </nav>

      <div className="pt-20 max-w-5xl mx-auto px-4 pb-16" ref={reportRef}>
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold">
            {(interview as { settings?: { interviewType?: string } })?.settings?.interviewType?.toUpperCase()} Interview Report
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            {interview && new Date((interview as { createdAt?: string }).createdAt || '').toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 overflow-x-auto pb-2">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="animate-fade-in">
          {activeTab === 'Overview' && overview && (
            <OverallScore data={overview as Parameters<typeof OverallScore>[0]['data']} />
          )}
          {activeTab === 'Body Language' && bodyLanguage && (
            <BodyLanguageReport data={bodyLanguage as Parameters<typeof BodyLanguageReport>[0]['data']} />
          )}
          {activeTab === 'Communication' && communication && (
            <CommunicationReport data={communication as Parameters<typeof CommunicationReport>[0]['data']} />
          )}
          {activeTab === 'Technical' && technical && (
            <TechnicalReport data={technical as Parameters<typeof TechnicalReport>[0]['data']} />
          )}
          {activeTab === 'Resume' && (
            <ResumeReport
              data={resumeData ? (() => {
                const rd = resumeData as {
                  extractedData?: { skills?: string[]; experience?: Array<{ company: string; role: string; duration: string }>; education?: Array<{ institution: string; degree: string }> };
                  atsScore?: { overall: number; keywordsMatch: number; formatScore: number; completenessScore: number; suggestions: string[] };
                };
                return {
                  skills: rd.extractedData?.skills,
                  experience: rd.extractedData?.experience,
                  education: rd.extractedData?.education,
                  atsScore: rd.atsScore,
                };
              })() : null}
            />
          )}
        </div>
      </div>
    </div>
  );
}
