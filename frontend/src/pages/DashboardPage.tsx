import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import axios from 'axios';
import ChatWindow from '../components/ChatWindow';
import {
  Briefcase,
  DollarSign,
  Send,
  MessageSquare,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Shield,
  Loader,
  AlertCircle,
  PlusCircle,
  Clock,
  ShieldAlert,
  User,
  Star,
  Settings,
  History,
  FileText,
  UploadCloud,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';

const DashboardPage: React.FC = () => {
  const { user, accessToken } = useSelector((state: RootState) => state.auth);
  
  // Tab states
  const [activeTab, setActiveTab] = useState<'overview' | 'marketplace' | 'my-projects' | 'contracts' | 'history' | 'settings' | 'admin'>('overview');
  
  // Loading & success/error notifications
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Data lists
  const [projects, setProjects] = useState<any[]>([]);
  const [contracts, setContracts] = useState<any[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<any[]>([]);
  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any | null>(null);

  // Selection states
  const [selectedProject, setSelectedProject] = useState<any | null>(null);
  const [projectBids, setProjectBids] = useState<any[]>([]);
  const [activeChat, setActiveChat] = useState<{ conversationId: string; projectName: string } | null>(null);

  // MULTI-STEP CREATE PROJECT FORM
  const [showPostModal, setShowPostModal] = useState(false);
  const [postStep, setPostStep] = useState(1);
  const [postTitle, setPostTitle] = useState('');
  const [postDesc, setPostDesc] = useState('');
  const [postBudget, setPostBudget] = useState('');
  const [postCategory, setPostCategory] = useState('');
  const [postSkills, setPostSkills] = useState('');
  const [postDeadline, setPostDeadline] = useState('');

  // FREELANCER SUBMIT BID FORM
  const [showBidModal, setShowBidModal] = useState<any | null>(null);
  const [bidAmount, setBidAmount] = useState('');
  const [bidDelivery, setBidDelivery] = useState('');
  const [bidLetter, setBidLetter] = useState('');

  // DELIVERABLE SUBMIT FORM
  const [selectedContractForSubmit, setSelectedContractForSubmit] = useState<any | null>(null);
  const [submitFile, setSubmitFile] = useState<File | null>(null);
  const [submitMessage, setSubmitMessage] = useState('');

  // STAR RATING FEEDBACK MODAL
  const [showRateModal, setShowRateModal] = useState<{ projectId: string; revieweeId: string; projectName: string } | null>(null);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');

  // SEARCH / FILTER STATE
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterMinBudget, setFilterMinBudget] = useState('');
  const [filterMaxBudget, setFilterMaxBudget] = useState('');
  const [filterSkills, setFilterSkills] = useState('');

  useEffect(() => {
    if (!user) return;
    if (user.role === 'Admin') {
      setActiveTab('admin');
    } else {
      setActiveTab('overview');
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    fetchData();
  }, [activeTab, user]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const config = { headers: { Authorization: `Bearer ${accessToken}` } };

      if (activeTab === 'overview') {
        if (user?.role === 'Client') {
          const res = await axios.get('http://localhost:5000/api/projects', config);
          setProjects(res.data.filter((p: any) => p.clientId === user.id));
        } else {
          const res = await axios.get('http://localhost:5000/api/contracts', config);
          setContracts(res.data);
        }
      }

      if (activeTab === 'marketplace') {
        let url = 'http://localhost:5000/api/projects?';
        if (searchQuery) url += `search=${searchQuery}&`;
        if (filterCategory) url += `category=${filterCategory}&`;
        if (filterMinBudget) url += `minBudget=${filterMinBudget}&`;
        if (filterMaxBudget) url += `maxBudget=${filterMaxBudget}&`;
        if (filterSkills) url += `skills=${filterSkills}&`;
        const res = await axios.get(url, config);
        setProjects(res.data.filter((p: any) => p.status === 'OPEN'));
      }

      if (activeTab === 'my-projects' && user?.role === 'Client') {
        const res = await axios.get('http://localhost:5000/api/projects', config);
        setProjects(res.data.filter((p: any) => p.clientId === user.id));
      }

      if (activeTab === 'contracts') {
        const res = await axios.get('http://localhost:5000/api/contracts', config);
        setContracts(res.data);
      }

      if (activeTab === 'history') {
        const res = await axios.get('http://localhost:5000/api/payments/history', config);
        setPaymentHistory(res.data);
      }

      if (activeTab === 'admin' && user?.role === 'Admin') {
        const anaRes = await axios.get('http://localhost:5000/api/admin/analytics', config);
        setAnalytics(anaRes.data);
        const usersRes = await axios.get('http://localhost:5000/api/admin/users', config);
        setAdminUsers(usersRes.data);
        const conRes = await axios.get('http://localhost:5000/api/contracts', config);
        setContracts(conRes.data); // load all disputed contracts
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error pulling data logs');
    } finally {
      setLoading(false);
    }
  };

  // Create project API submit
  const handlePostProject = async () => {
    setError(null);
    setSuccess(null);
    try {
      const config = { headers: { Authorization: `Bearer ${accessToken}` } };
      const skillsArray = postSkills.split(',').map((s) => s.trim()).filter(Boolean);

      const res = await axios.post(
        'http://localhost:5000/api/projects',
        {
          title: postTitle,
          description: postDesc,
          budget: parseFloat(postBudget),
          category: postCategory,
          skills: skillsArray,
          deadline: postDeadline,
        },
        config
      );

      setSuccess('Project posted successfully!');
      setProjects((prev) => [res.data, ...prev]);
      setShowPostModal(false);
      setPostStep(1);
      
      // Reset form fields
      setPostTitle('');
      setPostDesc('');
      setPostBudget('');
      setPostCategory('');
      setPostSkills('');
      setPostDeadline('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error creating project spec');
    }
  };

  // Inspect bids
  const handleSelectProject = async (project: any) => {
    setSelectedProject(project);
    setProjectBids([]);
    try {
      const config = { headers: { Authorization: `Bearer ${accessToken}` } };
      const res = await axios.get(`http://localhost:5000/api/projects/${project.id}/bids`, config);
      setProjectBids(res.data);
    } catch (err: any) {
      setError('Error pulling incoming bids list');
    }
  };

  // Accept bid
  const handleUpdateBidStatus = async (bidId: string, status: 'ACCEPTED' | 'REJECTED') => {
    setError(null);
    setSuccess(null);
    try {
      const config = { headers: { Authorization: `Bearer ${accessToken}` } };
      const res = await axios.put(`http://localhost:5000/api/bids/${bidId}/status`, { status }, config);
      setSuccess(res.data.message);
      if (selectedProject) handleSelectProject(selectedProject);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error updating bid proposal status');
    }
  };

  // Submit Bid
  const handlePlaceBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showBidModal) return;
    setError(null);
    setSuccess(null);
    try {
      const config = { headers: { Authorization: `Bearer ${accessToken}` } };
      await axios.post(
        `http://localhost:5000/api/projects/${showBidModal.id}/bids`,
        {
          amount: parseFloat(bidAmount),
          deliveryDays: parseInt(bidDelivery, 10),
          coverLetter: bidLetter,
        },
        config
      );

      setSuccess('Your proposal bid has been placed successfully!');
      setShowBidModal(null);
      setBidAmount('');
      setBidDelivery('');
      setBidLetter('');
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error placing bid');
    }
  };

  // Fund Escrow
  const handleFundEscrow = async (contractId: string) => {
    setError(null);
    setSuccess(null);
    try {
      const config = { headers: { Authorization: `Bearer ${accessToken}` } };
      const res = await axios.post(
        'http://localhost:5000/api/payments/fund',
        { contractId, paymentMethodId: 'pm_card_visa' },
        config
      );
      setSuccess(res.data.message);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error funding milestone escrow');
    }
  };

  // Release Escrow
  const handleReleaseEscrow = async (contractId: string) => {
    setError(null);
    setSuccess(null);
    try {
      const config = { headers: { Authorization: `Bearer ${accessToken}` } };
      const res = await axios.post(
        'http://localhost:5000/api/payments/release',
        { contractId, paymentIntentId: 'simulated_intent_id' },
        config
      );
      setSuccess(res.data.message);
      
      // Pull contract details to trigger review modal
      const completed = contracts.find((c) => c.id === contractId);
      if (completed) {
        setShowRateModal({
          projectId: completed.projectId,
          revieweeId: completed.freelancerId,
          projectName: completed.project?.title || 'Project Workspace',
        });
      }
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error releasing escrow payments');
    }
  };

  // Submit Deliverable Work (with Multer File Upload)
  const handleSubmitDeliverable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContractForSubmit || !submitFile) return;
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('file', submitFile);
      formData.append('message', submitMessage);

      const res = await axios.post(
        `http://localhost:5000/api/contracts/${selectedContractForSubmit.id}/submit`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      setSuccess(res.data.message);
      setSelectedContractForSubmit(null);
      setSubmitFile(null);
      setSubmitMessage('');
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error uploading work deliverable files');
    } finally {
      setLoading(false);
    }
  };

  // Client Approve Deliverable
  const handleReviewDeliverable = async (contractId: string, approve: boolean) => {
    setError(null);
    setSuccess(null);
    try {
      const config = { headers: { Authorization: `Bearer ${accessToken}` } };
      const res = await axios.post(
        `http://localhost:5000/api/contracts/${contractId}/approve`,
        { approve, message: approve ? 'Work approved' : 'Changes requested' },
        config
      );
      setSuccess(res.data.message);
      
      if (approve) {
        const completed = contracts.find((c) => c.id === contractId);
        if (completed) {
          setShowRateModal({
            projectId: completed.projectId,
            revieweeId: completed.freelancerId,
            projectName: completed.project?.title || 'Project Workspace',
          });
        }
      }
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error reviewing deliverable work');
    }
  };

  // Dispute Trigger
  const handleTriggerDispute = async (contractId: string) => {
    setError(null);
    setSuccess(null);
    try {
      const config = { headers: { Authorization: `Bearer ${accessToken}` } };
      const res = await axios.put(
        `http://localhost:5000/api/contracts/${contractId}/milestones`,
        { status: 'DISPUTED' },
        config
      );
      setSuccess('Contract marked as DISPUTED. Platform administrator has been flagged.');
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error flagging dispute');
    }
  };

  // Submit Rating Review
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showRateModal) return;
    setError(null);
    setSuccess(null);

    try {
      const config = { headers: { Authorization: `Bearer ${accessToken}` } };
      await axios.post(
        'http://localhost:5000/api/reviews',
        {
          rating: feedbackRating,
          comment: feedbackComment,
          projectId: showRateModal.projectId,
          revieweeId: showRateModal.revieweeId,
        },
        config
      );

      setSuccess('Rating review submitted successfully!');
      setShowRateModal(null);
      setFeedbackRating(5);
      setFeedbackComment('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error submitting review rating');
    }
  };

  // Open Chat Room Link
  const handleOpenChat = async (c: any) => {
    try {
      const config = { headers: { Authorization: `Bearer ${accessToken}` } };
      // Check if conversation exists
      let convListRes = await axios.get('http://localhost:5000/api/conversations', config);
      let activeConv = convListRes.data.find((cv: any) => cv.projectId === c.projectId);
      
      if (!activeConv) {
        // Award direct contract creates one, but let's establish fallback
        setActiveChat({ conversationId: c.projectId, projectName: c.project?.title || 'Workspace Room' });
      } else {
        setActiveChat({ conversationId: activeConv.id, projectName: c.project?.title || 'Workspace Room' });
      }
    } catch (err) {
      // Fallback
      setActiveChat({ conversationId: c.projectId, projectName: c.project?.title || 'Workspace Room' });
    }
  };

  // Admin toggles verification status
  const handleAdminVerifyUser = async (userId: string, isVerified: boolean) => {
    setError(null);
    setSuccess(null);
    try {
      const config = { headers: { Authorization: `Bearer ${accessToken}` } };
      const res = await axios.put(
        `http://localhost:5000/api/admin/users/${userId}/verify`,
        { isVerified },
        config
      );
      setSuccess(res.data.message);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error changing verification status');
    }
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400 space-y-4">
        <AlertCircle size={40} className="text-violet-500" />
        <p>You must be signed in to access the dashboard.</p>
      </div>
    );
  }

  // Dashboard Aggregates counts
  const clientProjectsPosted = projects.length;
  const clientEscrowSpent = contracts
    .filter((c) => c.status === 'COMPLETED')
    .reduce((sum, c) => sum + (c.project?.budget || 0), 0);

  const freelancerContractsCount = contracts.length;
  const freelancerEarnings = contracts
    .filter((c) => c.status === 'COMPLETED' && c.freelancerId === user.id)
    .reduce((sum, c) => sum + (c.project?.budget || 0), 0);

  return (
    <div className="space-y-8 py-4">
      {/* Banner Alerts */}
      {error && (
        <div className="flex items-center space-x-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-sm">
          <AlertCircle size={18} className="flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-sm">
          <CheckCircle size={18} className="flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Profile summary banner */}
      <div className="bg-slate-950 border border-slate-800 p-8 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(139,92,246,0.05),transparent_40%)]" />
        <div>
          <h1 className="text-3xl font-black text-white leading-none mb-1">Catalyst Workspace</h1>
          <p className="text-slate-400 text-sm">
            Welcome back, <span className="font-bold text-white">{user.name}</span> &bull; Role:{' '}
            <span className="font-mono text-fuchsia-400 font-bold uppercase">{user.role}</span>
          </p>
        </div>
        
        <div className="flex gap-3">
          {user.role === 'Client' && (
            <button
              onClick={() => {
                setShowPostModal(true);
                setPostStep(1);
              }}
              className="flex items-center space-x-2 px-5 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/15 transition cursor-pointer"
            >
              <PlusCircle size={18} />
              <span>Post a Project</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs list navigation */}
      <div className="flex border-b border-slate-800 space-x-8 text-sm font-semibold overflow-x-auto pb-1">
        {user.role !== 'Admin' && (
          <>
            <button
              onClick={() => setActiveTab('overview')}
              className={`pb-4 border-b-2 transition-all shrink-0 ${
                activeTab === 'overview' ? 'border-violet-500 text-violet-400' : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              Overview
            </button>
            {user.role === 'Freelancer' && (
              <button
                onClick={() => setActiveTab('marketplace')}
                className={`pb-4 border-b-2 transition-all shrink-0 ${
                  activeTab === 'marketplace' ? 'border-violet-500 text-violet-400' : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                Browse Projects
              </button>
            )}
            {user.role === 'Client' && (
              <button
                onClick={() => setActiveTab('my-projects')}
                className={`pb-4 border-b-2 transition-all shrink-0 ${
                  activeTab === 'my-projects' ? 'border-violet-500 text-violet-400' : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                My Postings
              </button>
            )}
            <button
              onClick={() => setActiveTab('contracts')}
              className={`pb-4 border-b-2 transition-all shrink-0 ${
                activeTab === 'contracts' ? 'border-violet-500 text-violet-400' : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              Contracts & Escrows
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`pb-4 border-b-2 transition-all shrink-0 ${
                activeTab === 'history' ? 'border-violet-500 text-violet-400' : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              Transaction Logs
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`pb-4 border-b-2 transition-all shrink-0 ${
                activeTab === 'settings' ? 'border-violet-500 text-violet-400' : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              Profile Settings
            </button>
          </>
        )}
        {user.role === 'Admin' && (
          <button
            onClick={() => setActiveTab('admin')}
            className={`pb-4 border-b-2 transition-all shrink-0 ${
              activeTab === 'admin' ? 'border-violet-500 text-violet-400' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            Admin Moderation
          </button>
        )}
      </div>

      {loading && (
        <div className="flex justify-center items-center py-12 text-slate-500">
          <Loader className="animate-spin mr-2" size={24} />
          <span>Syncing logs with Neon Database...</span>
        </div>
      )}

      {!loading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT WORKSPACE GRID */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* TAB: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {user.role === 'Client' ? (
                    <>
                      <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl">
                        <p className="text-xs text-slate-500 uppercase tracking-widest font-bold mb-1">Projects Posted</p>
                        <p className="text-3xl font-black text-white">{clientProjectsPosted}</p>
                      </div>
                      <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl">
                        <p className="text-xs text-slate-500 uppercase tracking-widest font-bold mb-1">Total Spent Volume</p>
                        <p className="text-3xl font-black text-white">${clientEscrowSpent}</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl">
                        <p className="text-xs text-slate-500 uppercase tracking-widest font-bold mb-1">Active Contracts</p>
                        <p className="text-3xl font-black text-white">{freelancerContractsCount}</p>
                      </div>
                      <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl">
                        <p className="text-xs text-slate-500 uppercase tracking-widest font-bold mb-1">Total Earnings</p>
                        <p className="text-3xl font-black text-white font-mono">${freelancerEarnings}</p>
                      </div>
                    </>
                  )}
                </div>

                <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl space-y-4">
                  <h3 className="text-lg font-bold text-white">
                    {user.role === 'Client' ? 'Manage My Postings' : 'Active Contracts Overview'}
                  </h3>
                  {user.role === 'Client' ? (
                    projects.length === 0 ? (
                      <p className="text-sm text-slate-500">No project postings found.</p>
                    ) : (
                      <div className="space-y-4">
                        {projects.map((p) => (
                          <div
                            key={p.id}
                            onClick={() => handleSelectProject(p)}
                            className={`p-4 rounded-xl border transition cursor-pointer ${
                              selectedProject?.id === p.id ? 'bg-slate-900 border-violet-500' : 'bg-slate-900/40 border-slate-850 hover:border-slate-750'
                            }`}
                          >
                            <div className="flex justify-between">
                              <h4 className="font-bold text-white">{p.title}</h4>
                              <span className="text-xs font-semibold px-2 py-0.5 bg-slate-800 text-violet-400 border border-slate-750 rounded uppercase">
                                {p.status}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 mt-1 line-clamp-2">{p.description}</p>
                          </div>
                        ))}
                      </div>
                    )
                  ) : contracts.length === 0 ? (
                    <p className="text-sm text-slate-500">No active work contracts found.</p>
                  ) : (
                    <div className="space-y-4">
                      {contracts.map((c) => (
                        <div key={c.id} className="p-4 bg-slate-900/40 border border-slate-800 rounded-xl flex justify-between items-center">
                          <div>
                            <h4 className="font-bold text-white">{c.project?.title}</h4>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Escrow: <span className="text-emerald-450 font-bold">${c.escrowBalance}</span> &bull; Status:{' '}
                              <span className="font-mono text-indigo-400 font-bold">{c.status}</span>
                            </p>
                          </div>
                          <button
                            onClick={() => handleOpenChat(c)}
                            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 text-xs font-bold rounded-lg flex items-center space-x-1.5 transition cursor-pointer"
                          >
                            <MessageSquare size={13} />
                            <span>Chat</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB: BROWSE PROJECTS (Freelancer) */}
            {activeTab === 'marketplace' && (
              <div className="space-y-6">
                <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl space-y-4">
                  <div className="flex items-center space-x-2 text-slate-300">
                    <Filter size={16} />
                    <span className="text-sm font-bold">Search & Filter Marketplace</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      type="text"
                      placeholder="Keyword Search..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="bg-slate-900 border border-slate-800 focus:border-violet-500 rounded-lg p-2 text-white text-xs outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Category"
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="bg-slate-900 border border-slate-800 focus:border-violet-500 rounded-lg p-2 text-white text-xs outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Skills (React,Node)"
                      value={filterSkills}
                      onChange={(e) => setFilterSkills(e.target.value)}
                      className="bg-slate-900 border border-slate-800 focus:border-violet-500 rounded-lg p-2 text-white text-xs outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="number"
                      placeholder="Min Budget"
                      value={filterMinBudget}
                      onChange={(e) => setFilterMinBudget(e.target.value)}
                      className="bg-slate-900 border border-slate-800 focus:border-violet-500 rounded-lg p-2 text-white text-xs outline-none"
                    />
                    <input
                      type="number"
                      placeholder="Max Budget"
                      value={filterMaxBudget}
                      onChange={(e) => setFilterMaxBudget(e.target.value)}
                      className="bg-slate-900 border border-slate-800 focus:border-violet-500 rounded-lg p-2 text-white text-xs outline-none"
                    />
                  </div>
                  <div className="flex justify-end pt-2">
                    <button
                      onClick={fetchData}
                      className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold rounded-lg flex items-center space-x-1.5 cursor-pointer"
                    >
                      <Search size={13} />
                      <span>Search</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {projects.map((p) => (
                    <div key={p.id} className="bg-slate-950 border border-slate-800 p-6 rounded-2xl space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-lg font-bold text-white">{p.title}</h3>
                          <p className="text-xs text-slate-500">Category: {p.category}</p>
                        </div>
                        <span className="text-base font-extrabold text-violet-400 font-mono">${p.budget}</span>
                      </div>
                      <p className="text-sm text-slate-400 leading-relaxed">{p.description}</p>
                      
                      <div className="flex justify-between items-center pt-2 border-t border-slate-900">
                        <span className="text-xs text-slate-500 flex items-center">
                          <Clock size={13} className="mr-1" />
                          Deadline: {new Date(p.deadline).toLocaleDateString()}
                        </span>
                        <button
                          onClick={() => setShowBidModal(p)}
                          className="px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-bold rounded-lg transition cursor-pointer"
                        >
                          Submit Bid
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: MY POSTINGS */}
            {activeTab === 'my-projects' && user.role === 'Client' && (
              <div className="space-y-4">
                {projects.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => handleSelectProject(p)}
                    className={`p-5 rounded-2xl border transition cursor-pointer ${
                      selectedProject?.id === p.id ? 'bg-slate-900 border-violet-500' : 'bg-slate-950 border-slate-800 hover:border-slate-750'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <h4 className="text-base font-bold text-white">{p.title}</h4>
                      <span className="text-xs bg-slate-800 text-violet-400 border border-slate-750 px-2 py-0.5 rounded uppercase font-bold">
                        {p.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB: CONTRACTS & ESCROWS */}
            {activeTab === 'contracts' && (
              <div className="space-y-6">
                {contracts.map((c) => (
                  <div key={c.id} className="bg-slate-950 border border-slate-800 p-6 rounded-2xl space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-base font-bold text-white">{c.project?.title}</h4>
                        <p className="text-xs text-slate-500">
                          {user.role === 'Client' ? `Freelancer: ${c.freelancer?.name}` : `Client: ${c.client?.name}`}
                        </p>
                      </div>
                      <span className="text-xs bg-slate-800 text-indigo-400 border border-slate-750 px-2 py-0.5 rounded uppercase font-bold">
                        {c.status}
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-2 bg-slate-900/40 rounded-xl px-4 text-xs">
                      <span className="text-slate-400">Escrow Balance:</span>
                      <span className="text-emerald-400 font-extrabold text-sm font-mono">${c.escrowBalance}</span>
                    </div>

                    {/* Display submitted deliverable work files */}
                    {c.deliverables?.length > 0 && (
                      <div className="space-y-2 pt-2">
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Work Deliverables Submitted</p>
                        {c.deliverables.map((del: any) => (
                          <div key={del.id} className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex justify-between items-center text-xs">
                            <div>
                              <p className="font-bold text-slate-200">{del.fileName}</p>
                              <p className="text-slate-500 mt-0.5">"{del.message}"</p>
                            </div>
                            <a
                              href={`http://localhost:5000${del.filePath}`}
                              download
                              target="_blank"
                              rel="noreferrer"
                              className="text-violet-400 hover:text-violet-300 font-semibold flex items-center space-x-1"
                            >
                              <FileText size={14} className="mr-1" />
                              <span>Download file</span>
                            </a>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2 justify-end pt-4 border-t border-slate-900">
                      <button
                        onClick={() => handleOpenChat(c)}
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-200 text-xs font-bold rounded-lg flex items-center space-x-1.5 transition cursor-pointer"
                      >
                        <MessageSquare size={14} />
                        <span>Workroom Chat</span>
                      </button>

                      {user.role === 'Client' && c.status === 'ACTIVE' && (
                        <button
                          onClick={() => handleFundEscrow(c.id)}
                          className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold rounded-lg flex items-center space-x-1.5 transition cursor-pointer"
                        >
                          <DollarSign size={14} />
                          <span>Fund Escrow</span>
                        </button>
                      )}

                      {user.role === 'Client' && c.status === 'MILESTONE_PENDING' && (
                        <>
                          <button
                            onClick={() => handleReviewDeliverable(c.id, true)}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg flex items-center space-x-1.5 transition cursor-pointer"
                          >
                            <CheckCircle size={14} />
                            <span>Approve & Release</span>
                          </button>
                          <button
                            onClick={() => handleReviewDeliverable(c.id, false)}
                            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-350 text-xs font-bold rounded-lg flex items-center space-x-1.5 transition cursor-pointer"
                          >
                            <XCircle size={14} />
                            <span>Reject / Request Changes</span>
                          </button>
                        </>
                      )}

                      {user.role === 'Freelancer' && c.status === 'ACTIVE' && (
                        <button
                          onClick={() => setSelectedContractForSubmit(c)}
                          className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold rounded-lg flex items-center space-x-1.5 transition cursor-pointer"
                        >
                          <UploadCloud size={14} />
                          <span>Submit Deliverable Work</span>
                        </button>
                      )}

                      {/* Dispute Trigger */}
                      {c.status === 'MILESTONE_PENDING' && (
                        <button
                          onClick={() => handleTriggerDispute(c.id)}
                          className="px-4 py-2 bg-rose-950/20 hover:bg-rose-950/45 text-rose-400 border border-rose-900/40 text-xs font-bold rounded-lg flex items-center space-x-1.5 transition cursor-pointer"
                        >
                          <ShieldAlert size={14} />
                          <span>Flag Dispute</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB: TRANSACTION LOGS */}
            {activeTab === 'history' && (
              <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl space-y-4">
                <div className="flex items-center space-x-2 text-white">
                  <History size={18} />
                  <h3 className="text-base font-bold">Billing & Transaction History</h3>
                </div>
                {paymentHistory.length === 0 ? (
                  <p className="text-sm text-slate-500">No payment transaction records found.</p>
                ) : (
                  <div className="space-y-4">
                    {paymentHistory.map((log, idx) => (
                      <div key={idx} className="p-4 bg-slate-900/40 border border-slate-800 rounded-xl flex justify-between items-center text-xs">
                        <div>
                          <p className="font-bold text-white">{log.type}</p>
                          <p className="text-slate-500 mt-0.5">Project: {log.projectName}</p>
                          <p className="text-[10px] text-slate-550">Date: {new Date(log.date).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-emerald-450 font-black text-sm">${log.amount}</p>
                          <span className="text-[10px] text-slate-400">{log.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB: PROFILE & SETTINGS */}
            {activeTab === 'settings' && (
              <div className="bg-slate-950 border border-slate-800 p-8 rounded-2xl space-y-6">
                <div className="flex items-center space-x-2 text-white">
                  <Settings size={18} />
                  <h3 className="text-base font-bold">Account Settings & Profile</h3>
                </div>
                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-450 font-bold mb-1.5">User ID</label>
                    <input
                      type="text"
                      disabled
                      value={user.id}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-slate-400 outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-450 font-bold mb-1.5">Email Address</label>
                    <input
                      type="text"
                      disabled
                      value={user.email}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-slate-400 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-450 font-bold mb-1.5">Full Name</label>
                    <input
                      type="text"
                      disabled
                      value={user.name}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-slate-400 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-450 font-bold mb-1.5">Account Role</label>
                    <input
                      type="text"
                      disabled
                      value={user.role}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-slate-400 outline-none font-mono uppercase"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-slate-450 font-bold">Verification Status:</span>
                    <span
                      className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${
                        user.isVerified ? 'bg-emerald-500/10 text-emerald-450' : 'bg-rose-500/10 text-rose-400'
                      }`}
                    >
                      {user.isVerified ? 'Verified Profile' : 'Pending Verification'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: ADMIN (Platform Moderation & Disputes) */}
            {activeTab === 'admin' && user.role === 'Admin' && (
              <div className="space-y-8">
                {analytics && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center">
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Clients</p>
                      <p className="text-2xl font-black text-white">{analytics.users?.Client || 0}</p>
                    </div>
                    <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center">
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Freelancers</p>
                      <p className="text-2xl font-black text-white">{analytics.users?.Freelancer || 0}</p>
                    </div>
                    <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center">
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Escrowed Balance</p>
                      <p className="text-2xl font-black text-emerald-450 font-mono">${analytics.totalEscrowBalance}</p>
                    </div>
                    <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center">
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Volume Released</p>
                      <p className="text-2xl font-black text-white font-mono">${analytics.totalReleasedFunds}</p>
                    </div>
                  </div>
                )}

                {/* Dispute resolution work section */}
                <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl space-y-4">
                  <div className="flex items-center space-x-2 text-amber-500">
                    <ShieldAlert size={18} />
                    <span className="font-bold text-sm">Disputed Contracts Resolution</span>
                  </div>
                  {contracts.filter((c) => c.status === 'DISPUTED').length === 0 ? (
                    <p className="text-xs text-slate-500">No active project contract disputes registered.</p>
                  ) : (
                    <div className="space-y-4 text-xs">
                      {contracts
                        .filter((c) => c.status === 'DISPUTED')
                        .map((c) => (
                          <div key={c.id} className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-slate-200">{c.project?.title}</span>
                              <span className="font-mono text-emerald-450 font-bold">${c.escrowBalance}</span>
                            </div>
                            <p className="text-slate-500 text-[10px]">
                              Client: {c.client?.name} &bull; Freelancer: {c.freelancer?.name}
                            </p>
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleReleaseEscrow(c.id)}
                                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[10px] font-bold transition cursor-pointer"
                              >
                                Release to Freelancer
                              </button>
                              <button
                                onClick={() => handleReviewDeliverable(c.id, false)} // setting status back to ACTIVE cancels payment
                                className="px-3.5 py-1.5 bg-rose-650 hover:bg-rose-500 text-white rounded text-[10px] font-bold transition cursor-pointer"
                              >
                                Refund Client
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                {/* Users List & Verification controls */}
                <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl space-y-4">
                  <div className="flex items-center space-x-2 text-violet-400">
                    <User size={18} />
                    <span className="font-bold text-sm">Platform Verification Moderation</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-500 uppercase text-[9px] tracking-wider">
                          <th className="pb-3">Name</th>
                          <th className="pb-3">Email</th>
                          <th className="pb-3">Role</th>
                          <th className="pb-3">Verification</th>
                          <th className="pb-3">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {adminUsers.map((u) => (
                          <tr key={u.id} className="border-b border-slate-900/60 hover:bg-slate-900/10">
                            <td className="py-3.5 text-slate-200">{u.name}</td>
                            <td className="py-3.5 text-slate-450 font-mono">{u.email}</td>
                            <td className="py-3.5 text-slate-450 uppercase font-mono">{u.role}</td>
                            <td className="py-3.5">
                              <span
                                className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                  u.isVerified ? 'bg-emerald-500/10 text-emerald-450' : 'bg-rose-500/10 text-rose-450'
                                }`}
                              >
                                {u.isVerified ? 'Verified' : 'Pending'}
                              </span>
                            </td>
                            <td className="py-3.5">
                              <button
                                onClick={() => handleAdminVerifyUser(u.id, !u.isVerified)}
                                className={`text-[10px] font-bold uppercase transition ${
                                  u.isVerified ? 'text-rose-450 hover:text-rose-400' : 'text-emerald-450 hover:text-emerald-400'
                                }`}
                              >
                                {u.isVerified ? 'Unverify' : 'Verify'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT SIDEBAR PANEL */}
          <div className="space-y-8">
            {activeChat ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-white text-sm">Room Conversation</h3>
                  <button
                    onClick={() => setActiveChat(null)}
                    className="text-xs text-slate-500 hover:text-slate-350 font-semibold"
                  >
                    Close chat
                  </button>
                </div>
                <ChatWindow
                  projectId={activeChat.conversationId}
                  projectName={activeChat.projectName}
                  currentUserId={user.id}
                  currentUserName={user.name}
                  accessToken={accessToken || ''}
                />
              </div>
            ) : selectedProject && user.role === 'Client' ? (
              <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-white">Project Details</h3>
                  <button onClick={() => setSelectedProject(null)} className="text-xs text-slate-500 hover:text-slate-350">
                    Close Details
                  </button>
                </div>

                <div className="space-y-1">
                  <h4 className="font-bold text-white leading-tight">{selectedProject.title}</h4>
                  <p className="text-xs text-slate-500">Category: {selectedProject.category}</p>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">{selectedProject.description}</p>

                <div className="space-y-3 pt-4 border-t border-slate-900">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Incoming Proposals ({projectBids.length})</h4>
                  {projectBids.length === 0 ? (
                    <p className="text-xs text-slate-500">No bids submitted yet for this posting.</p>
                  ) : (
                    <div className="space-y-3">
                      {projectBids.map((b) => (
                        <div key={b.id} className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-2 text-xs">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-slate-200">{b.freelancer?.name}</span>
                            <span className="text-violet-400 font-mono font-bold">${b.amount}</span>
                          </div>
                          <p className="text-[10px] text-slate-500">"{b.coverLetter}"</p>
                          <div className="flex justify-between items-center pt-2">
                            <span className="text-[9px] text-slate-500">Delivery in {b.deliveryDays} days</span>
                            {b.status === 'PENDING' && (
                              <div className="flex gap-1">
                                <button
                                  onClick={() => handleUpdateBidStatus(b.id, 'ACCEPTED')}
                                  className="px-2 py-1 bg-violet-600 text-white rounded text-[10px] font-bold hover:bg-violet-500 transition cursor-pointer"
                                >
                                  Accept
                                </button>
                                <button
                                  onClick={() => handleUpdateBidStatus(b.id, 'REJECTED')}
                                  className="px-2 py-1 bg-slate-800 text-slate-400 rounded text-[10px] font-bold hover:bg-slate-750 transition cursor-pointer"
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-slate-950 border border-slate-850 p-6 rounded-2xl text-center space-y-3 text-slate-500 py-10">
                <Briefcase size={30} className="mx-auto text-slate-600" />
                <h4 className="text-xs font-bold text-slate-400 uppercase">Context Panel</h4>
                <p className="text-[11px] leading-relaxed text-slate-500">
                  {user.role === 'Client'
                    ? 'Select one of your posted projects to view bids, accept proposals and fund secure contracts.'
                    : 'Browse open projects in the marketplace, place custom bids and enter socket workrooms.'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MULTI-STEP CREATE PROJECT MODAL (Client) */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-slate-950 border border-slate-800 p-8 rounded-2xl shadow-2xl relative">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-white">Post a New Project Specification</h3>
              <span className="text-xs font-mono text-fuchsia-400">Step {postStep} of 3</span>
            </div>

            {/* Step Indicators */}
            <div className="flex gap-2 mb-6">
              {[1, 2, 3].map((step) => (
                <div
                  key={step}
                  className={`flex-grow h-1.5 rounded-full transition-colors ${
                    step <= postStep ? 'bg-violet-600' : 'bg-slate-800'
                  }`}
                />
              ))}
            </div>

            {/* Step Forms */}
            {postStep === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-450 mb-1">Project Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Senior React Developer"
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 focus:border-violet-500 rounded-lg p-2.5 text-white text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-450 mb-1">Description Specs</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Describe details of the project..."
                    value={postDesc}
                    onChange={(e) => setPostDesc(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 focus:border-violet-500 rounded-lg p-2.5 text-white text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-450 mb-1">Category</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Frontend Development"
                    value={postCategory}
                    onChange={(e) => setPostCategory(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 focus:border-violet-500 rounded-lg p-2.5 text-white text-xs outline-none"
                  />
                </div>
              </div>
            )}

            {postStep === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-450 mb-1">Skills Needed (Comma separated)</label>
                  <input
                    type="text"
                    placeholder="React, TypeScript, Redux"
                    value={postSkills}
                    onChange={(e) => setPostSkills(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 focus:border-violet-500 rounded-lg p-2.5 text-white text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-450 mb-1">Target Deadline</label>
                  <input
                    type="date"
                    required
                    value={postDeadline}
                    onChange={(e) => setPostDeadline(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 focus:border-violet-500 rounded-lg p-2.5 text-white text-xs outline-none"
                  />
                </div>
              </div>
            )}

            {postStep === 3 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-450 mb-1">Budget ($)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 1500"
                    value={postBudget}
                    onChange={(e) => setPostBudget(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 focus:border-violet-500 rounded-lg p-2.5 text-white text-xs outline-none"
                  />
                </div>
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-2 text-xs text-slate-400">
                  <p className="font-bold text-white text-sm">Preview Posting Details</p>
                  <p>Title: <span className="text-white">{postTitle}</span></p>
                  <p>Budget: <span className="text-white font-mono">${postBudget}</span></p>
                  <p>Category: <span className="text-white">{postCategory}</span></p>
                  <p>Deadline: <span className="text-white">{postDeadline}</span></p>
                </div>
              </div>
            )}

            {/* Step buttons */}
            <div className="flex justify-between pt-6 mt-4 border-t border-slate-900">
              <button
                type="button"
                onClick={() => {
                  if (postStep > 1) setPostStep((s) => s - 1);
                  else setShowPostModal(false);
                }}
                className="px-4 py-2 border border-slate-800 text-slate-400 hover:text-white rounded-lg text-xs flex items-center space-x-1"
              >
                <ChevronLeft size={14} />
                <span>{postStep === 1 ? 'Cancel' : 'Back'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (postStep < 3) setPostStep((s) => s + 1);
                  else handlePostProject();
                }}
                className="px-5 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold rounded-lg text-xs flex items-center space-x-1"
              >
                <span>{postStep === 3 ? 'Publish spec' : 'Next'}</span>
                {postStep < 3 && <ChevronRight size={14} />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELIVERABLE FILE SUBMIT MODAL (Freelancer) */}
      {selectedContractForSubmit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-slate-950 border border-slate-800 p-8 rounded-2xl shadow-2xl relative">
            <h3 className="text-xl font-bold text-white mb-2">Submit Deliverable Work</h3>
            <p className="text-xs text-slate-450 mb-6">Contract ID: <span className="font-mono text-violet-400">{selectedContractForSubmit.id}</span></p>
            
            <form onSubmit={handleSubmitDeliverable} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-450 mb-1.5">Deliverable File Attachment</label>
                <input
                  type="file"
                  required
                  onChange={(e) => setSubmitFile(e.target.files?.[0] || null)}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-violet-500 rounded-lg p-2.5 text-white text-xs outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-450 mb-1.5">Submission Message</label>
                <textarea
                  rows={4}
                  placeholder="Explain deliverables completed..."
                  value={submitMessage}
                  onChange={(e) => setSubmitMessage(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-violet-500 rounded-lg p-2.5 text-white text-xs outline-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-900">
                <button
                  type="button"
                  onClick={() => setSelectedContractForSubmit(null)}
                  className="px-4 py-2 border border-slate-800 text-slate-400 hover:text-white rounded-lg text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold rounded-lg text-xs"
                >
                  Upload Work Deliverables
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STAR RATING REVIEW MODAL */}
      {showRateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-slate-950 border border-slate-800 p-8 rounded-2xl shadow-2xl relative">
            <h3 className="text-xl font-bold text-white mb-2">Leave a Rating Review</h3>
            <p className="text-xs text-slate-450 mb-6">Congratulations on completing project: <span className="text-violet-400 font-bold">{showRateModal.projectName}</span></p>
            
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div className="flex items-center space-x-2 justify-center py-4 bg-slate-900/20 border border-slate-900 rounded-xl">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFeedbackRating(star)}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      size={32}
                      className={star <= feedbackRating ? 'fill-amber-400 text-amber-400' : 'text-slate-700'}
                    />
                  </button>
                ))}
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-450 mb-1.5">Feedback Comment</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Share details of your experience working with this partner..."
                  value={feedbackComment}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-violet-500 rounded-lg p-2.5 text-white text-xs outline-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-900">
                <button
                  type="button"
                  onClick={() => setShowRateModal(null)}
                  className="px-4 py-2 border border-slate-800 text-slate-400 hover:text-white rounded-lg text-xs"
                >
                  Skip
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold rounded-lg text-xs"
                >
                  Submit Star Rating
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FREELANCER SUBMIT PROPOSAL MODAL */}
      {showBidModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-slate-950 border border-slate-800 p-8 rounded-2xl shadow-2xl relative">
            <h3 className="text-xl font-bold text-white mb-2">Submit Proposal Bid</h3>
            <p className="text-xs text-slate-405 mb-6">Project: <span className="text-violet-400 font-bold">{showBidModal.title}</span></p>
            <form onSubmit={handlePlaceBid} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-450 mb-1">Bid Amount ($)</label>
                  <input
                    type="number"
                    required
                    placeholder="Proposed budget price"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 focus:border-violet-500 rounded-lg p-2.5 text-white text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-450 mb-1">Delivery Time (Days)</label>
                  <input
                    type="number"
                    required
                    placeholder="Days to deliver"
                    value={bidDelivery}
                    onChange={(e) => setBidDelivery(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 focus:border-violet-500 rounded-lg p-2.5 text-white text-xs outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-450 mb-1">Cover Letter Proposal</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Explain why you are a good fit for this project..."
                  value={bidLetter}
                  onChange={(e) => setBidLetter(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-violet-500 rounded-lg p-2.5 text-white text-xs outline-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-900">
                <button
                  type="button"
                  onClick={() => setShowBidModal(null)}
                  className="px-4 py-2 border border-slate-800 text-slate-400 hover:text-white rounded-lg text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold rounded-lg text-xs"
                >
                  Submit Proposal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;