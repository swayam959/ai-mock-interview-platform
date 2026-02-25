import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Brain, Plus, FileText, TrendingUp, Award, Clock, BarChart2, LogOut, ChevronRight } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { dashboardAPI } from '../utils/api';
import { useAppStore } from '../store';

interface Stats {
  totalInterviews: number;
  completedInterviews: number;
  averageScore: number;
  improvementTrend: number;
  totalResumes: number;
  scoreHistory: Array<{ date: string; score: number }>;
}

interface RecentInterview {
  _id: string;
  settings: { interviewType: string; difficulty: string; jobRole?: string };
  overallScore: number;
  readinessLevel: string;
  status: string;
  createdAt: string;
}

const readinessColors: Record<string, string> = {
  'Excellent': 'text-green-400 bg-green-400/10',
  'Interview Ready': 'text-emerald-400 bg-emerald-400/10',
  'Almost Ready': 'text-amber-400 bg-amber-400/10',
  'Needs Improvement': 'text-orange-400 bg-orange-400/10',
  'Not Ready': 'text-red-400 bg-red-400/10',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAppStore();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<RecentInterview[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, recentRes] = await Promise.all([
          dashboardAPI.getStats(),
          dashboardAPI.getRecent(),
        ]);
        setStats(statsRes.data.stats);
        setRecent(recentRes.data.interviews);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-white">
      {/* Sidebar / Top Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0F172A]/95 backdrop-blur border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg">InterviewAI</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-400 text-sm hidden sm:block">
              Welcome, <span className="text-white font-medium">{user?.name}</span>
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all text-sm"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:block">Logout</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="pt-16 max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-gray-400 mt-1">Track your interview performance and progress</p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/resume"
              className="flex items-center gap-2 px-4 py-2 border border-white/10 hover:border-indigo-500/50 hover:bg-indigo-500/10 rounded-xl text-sm font-medium transition-all"
            >
              <FileText className="w-4 h-4" />
              Upload Resume
            </Link>
            <Link
              to="/interview/setup"
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 rounded-xl text-sm font-semibold transition-all"
            >
              <Plus className="w-4 h-4" />
              New Interview
            </Link>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full" />
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                {
                  label: 'Total Interviews',
                  value: stats?.totalInterviews || 0,
                  icon: BarChart2,
                  color: 'from-indigo-500 to-blue-500',
                  sub: `${stats?.completedInterviews || 0} completed`,
                },
                {
                  label: 'Average Score',
                  value: `${stats?.averageScore || 0}%`,
                  icon: Award,
                  color: 'from-purple-500 to-indigo-500',
                  sub: 'across all sessions',
                },
                {
                  label: 'Improvement',
                  value: `${stats?.improvementTrend && stats.improvementTrend > 0 ? '+' : ''}${stats?.improvementTrend || 0}%`,
                  icon: TrendingUp,
                  color: stats?.improvementTrend && stats.improvementTrend > 0 ? 'from-green-500 to-emerald-500' : 'from-orange-500 to-amber-500',
                  sub: 'vs previous sessions',
                },
                {
                  label: 'Resumes',
                  value: stats?.totalResumes || 0,
                  icon: FileText,
                  color: 'from-pink-500 to-rose-500',
                  sub: 'uploaded & analyzed',
                },
              ].map((card) => (
                <div key={card.label} className="glass rounded-2xl p-5">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-3`}>
                    <card.icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="text-2xl font-bold mb-1">{card.value}</div>
                  <div className="text-sm font-medium text-gray-200">{card.label}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{card.sub}</div>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              {/* Score Chart */}
              <div className="lg:col-span-2 glass rounded-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold">Score Progress</h2>
                  <span className="text-xs text-gray-500">Last 10 sessions</span>
                </div>
                {stats?.scoreHistory && stats.scoreHistory.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={stats.scoreHistory}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis
                        dataKey="date"
                        tick={{ fill: '#9CA3AF', fontSize: 11 }}
                        tickFormatter={(v) => v.slice(5)}
                      />
                      <YAxis
                        tick={{ fill: '#9CA3AF', fontSize: 11 }}
                        domain={[0, 100]}
                      />
                      <Tooltip
                        contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                        labelStyle={{ color: '#e2e8f0' }}
                        itemStyle={{ color: '#818cf8' }}
                      />
                      <Line
                        type="monotone"
                        dataKey="score"
                        stroke="#6366f1"
                        strokeWidth={2.5}
                        dot={{ fill: '#6366f1', r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-48 flex items-center justify-center text-gray-500">
                    <div className="text-center">
                      <BarChart2 className="w-12 h-12 mx-auto mb-2 opacity-30" />
                      <p>Complete interviews to see your progress</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Actions */}
              <div className="glass rounded-2xl p-6">
                <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
                <div className="space-y-3">
                  {[
                    { label: 'Start Technical Interview', desc: 'Coding & system design', link: '/interview/setup', color: 'from-indigo-500 to-blue-500' },
                    { label: 'Upload Resume', desc: 'Get ATS score & analysis', link: '/resume', color: 'from-purple-500 to-indigo-500' },
                    { label: 'HR Interview', desc: 'Behavioral questions', link: '/interview/setup', color: 'from-pink-500 to-rose-500' },
                  ].map((action) => (
                    <Link
                      key={action.label}
                      to={action.link}
                      className="flex items-center justify-between p-3 rounded-xl border border-white/5 hover:border-indigo-500/30 hover:bg-indigo-500/5 transition-all group"
                    >
                      <div>
                        <div className="text-sm font-medium">{action.label}</div>
                        <div className="text-xs text-gray-500">{action.desc}</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-indigo-400 transition-colors" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Interviews */}
            <div className="glass rounded-2xl p-6 mt-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold">Recent Interviews</h2>
                <Link to="/interview/setup" className="text-sm text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                  New Interview <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
              {recent.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-xs text-gray-500 uppercase tracking-wider">
                        <th className="text-left pb-3 pr-4">Type</th>
                        <th className="text-left pb-3 pr-4">Difficulty</th>
                        <th className="text-left pb-3 pr-4">Score</th>
                        <th className="text-left pb-3 pr-4">Readiness</th>
                        <th className="text-left pb-3 pr-4">Status</th>
                        <th className="text-left pb-3">Date</th>
                        <th className="text-left pb-3"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {recent.map((interview) => (
                        <tr key={interview._id} className="hover:bg-white/5 transition-colors">
                          <td className="py-3 pr-4 text-sm capitalize">{interview.settings.interviewType}</td>
                          <td className="py-3 pr-4">
                            <span className="text-xs px-2 py-1 rounded-full bg-white/5 capitalize">{interview.settings.difficulty}</span>
                          </td>
                          <td className="py-3 pr-4">
                            <span className={`text-sm font-semibold ${interview.overallScore >= 70 ? 'text-green-400' : interview.overallScore >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
                              {interview.overallScore || 0}%
                            </span>
                          </td>
                          <td className="py-3 pr-4">
                            {interview.readinessLevel && (
                              <span className={`text-xs px-2 py-1 rounded-full ${readinessColors[interview.readinessLevel] || 'text-gray-400 bg-gray-400/10'}`}>
                                {interview.readinessLevel}
                              </span>
                            )}
                          </td>
                          <td className="py-3 pr-4">
                            <span className={`text-xs px-2 py-1 rounded-full ${interview.status === 'completed' ? 'bg-green-500/10 text-green-400' : 'bg-amber-500/10 text-amber-400'}`}>
                              {interview.status}
                            </span>
                          </td>
                          <td className="py-3 pr-4 text-xs text-gray-500">
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {new Date(interview.createdAt).toLocaleDateString()}
                            </div>
                          </td>
                          <td className="py-3">
                            {interview.status === 'completed' && (
                              <Link
                                to={`/interview/${interview._id}/report`}
                                className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                              >
                                View Report <ChevronRight className="w-3 h-3" />
                              </Link>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <BarChart2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="font-medium">No interviews yet</p>
                  <p className="text-sm mt-1">Start your first interview to see data here</p>
                  <Link
                    to="/interview/setup"
                    className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-sm text-white transition-colors"
                  >
                    <Plus className="w-4 h-4" /> Start Now
                  </Link>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
