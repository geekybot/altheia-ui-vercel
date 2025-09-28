
import React, { useState } from 'react';
import { 
  Scale, 
  MessageCircle, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Upload, 
  User, 
  Calendar, 
  Tag, 
  ArrowRight,
  Search,
  Plus,
  Eye,
  Send,
  Users,
  Gavel,
  Timer,
  TrendingUp
} from 'lucide-react';

// Types for dispute management
interface Dispute {
  id: string;
  title: string;
  description: string;
  type: 'asset_verification' | 'transaction' | 'validator_performance' | 'platform_issue' | 'other';
  category: 'technical' | 'financial' | 'compliance' | 'conduct';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'submitted' | 'under_review' | 'investigating' | 'mediation' | 'arbitration' | 'resolved' | 'closed';
  submittedBy: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  respondent?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  assignedTo?: {
    id: string;
    name: string;
    role: 'mediator' | 'arbitrator' | 'admin';
  };
  createdAt: string;
  updatedAt: string;
  deadline?: string;
  resolutionDate?: string;
  evidence: Evidence[];
  messages: DisputeMessage[];
  timeline: TimelineEvent[];
  resolution?: Resolution;
  tags: string[];
  relatedAssetId?: string;
  relatedTransactionId?: string;
}

interface Evidence {
  id: string;
  type: 'document' | 'image' | 'video' | 'link' | 'other';
  filename: string;
  url: string;
  uploadedBy: string;
  uploadedAt: string;
  description?: string;
  size: number;
  verified: boolean;
}

interface DisputeMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  content: string;
  timestamp: string;
  type: 'comment' | 'system' | 'decision' | 'request';
  attachments?: Evidence[];
  isPrivate: boolean;
}

interface TimelineEvent {
  id: string;
  type: 'created' | 'assigned' | 'evidence_added' | 'message_sent' | 'status_changed' | 'deadline_extended' | 'resolved';
  description: string;
  timestamp: string;
  actor: string;
  details?: Record<string, any>;
}

interface Resolution {
  outcome: 'resolved_favor_complainant' | 'resolved_favor_respondent' | 'partial_resolution' | 'dismissed' | 'withdrawn';
  summary: string;
  details: string;
  compensation?: {
    amount: number;
    currency: string;
    recipient: string;
  };
  actions: string[];
  enforcementRequired: boolean;
  appealAllowed: boolean;
  appealDeadline?: string;
}

interface DisputeStats {
  total: number;
  pending: number;
  resolved: number;
  averageResolutionTime: number; // in hours
  satisfactionRate: number; // percentage
  byType: Record<string, number>;
  byStatus: Record<string, number>;
}

interface DisputeResolutionProps {
  userRole?: 'user' | 'mediator' | 'arbitrator' | 'admin';
  userId?: string;
  onDisputeSubmit?: (dispute: Partial<Dispute>) => void;
  onDisputeUpdate?: (disputeId: string, updates: Partial<Dispute>) => void;
}

export const DisputeResolution: React.FC<DisputeResolutionProps> = ({ 
  userRole = 'user',
  userId,
  onDisputeSubmit
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'disputes' | 'new' | 'assigned' | 'stats'>('overview');
  const [selectedDispute, setSelectedDispute] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewDisputeForm, setShowNewDisputeForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Mock data - replace with actual API calls
  const [disputes, setDisputes] = useState<Dispute[]>([
    {
      id: 'dispute-1',
      title: 'Asset Verification Discrepancy',
      description: 'The asset verification results appear to be inconsistent with the submitted documentation.',
      type: 'asset_verification',
      category: 'technical',
      priority: 'high',
      status: 'under_review',
      submittedBy: {
        id: 'user-1',
        name: 'Alice Johnson',
        email: 'alice@example.com',
        role: 'issuer'
      },
      respondent: {
        id: 'user-2',
        name: 'Bob Wilson',
        email: 'bob@example.com',
        role: 'validator'
      },
      assignedTo: {
        id: 'mediator-1',
        name: 'Sarah Davis',
        role: 'mediator'
      },
      createdAt: '2024-03-20T10:00:00Z',
      updatedAt: '2024-03-20T14:30:00Z',
      deadline: '2024-03-27T10:00:00Z',
      evidence: [
        {
          id: 'evidence-1',
          type: 'document',
          filename: 'original_documentation.pdf',
          url: '/evidence/evidence-1.pdf',
          uploadedBy: 'user-1',
          uploadedAt: '2024-03-20T10:05:00Z',
          description: 'Original asset documentation',
          size: 2048576,
          verified: true
        }
      ],
      messages: [
        {
          id: 'msg-1',
          senderId: 'user-1',
          senderName: 'Alice Johnson',
          senderRole: 'issuer',
          content: 'I believe there was an error in the verification process. The validator seems to have missed key documentation.',
          timestamp: '2024-03-20T10:30:00Z',
          type: 'comment',
          isPrivate: false
        }
      ],
      timeline: [
        {
          id: 'timeline-1',
          type: 'created',
          description: 'Dispute submitted',
          timestamp: '2024-03-20T10:00:00Z',
          actor: 'Alice Johnson'
        },
        {
          id: 'timeline-2',
          type: 'assigned',
          description: 'Assigned to mediator Sarah Davis',
          timestamp: '2024-03-20T11:00:00Z',
          actor: 'System'
        }
      ],
      tags: ['verification', 'documentation', 'urgent'],
      relatedAssetId: 'asset-123'
    },
    {
      id: 'dispute-2',
      title: 'Transaction Fee Dispute',
      description: 'Unexpected high transaction fees were charged during the asset purchase.',
      type: 'transaction',
      category: 'financial',
      priority: 'medium',
      status: 'mediation',
      submittedBy: {
        id: 'user-3',
        name: 'Charlie Brown',
        email: 'charlie@example.com',
        role: 'investor'
      },
      assignedTo: {
        id: 'mediator-2',
        name: 'Mike Thompson',
        role: 'mediator'
      },
      createdAt: '2024-03-19T15:00:00Z',
      updatedAt: '2024-03-20T09:00:00Z',
      deadline: '2024-03-26T15:00:00Z',
      evidence: [],
      messages: [],
      timeline: [],
      tags: ['transaction', 'fees'],
      relatedTransactionId: 'tx-456'
    }
  ]);

  const [disputeStats] = useState<DisputeStats>({
    total: 156,
    pending: 23,
    resolved: 133,
    averageResolutionTime: 72, // hours
    satisfactionRate: 87, // percentage
    byType: {
      'asset_verification': 45,
      'transaction': 38,
      'validator_performance': 28,
      'platform_issue': 25,
      'other': 20
    },
    byStatus: {
      'submitted': 8,
      'under_review': 12,
      'investigating': 7,
      'mediation': 15,
      'arbitration': 3,
      'resolved': 98,
      'closed': 35
    }
  });

  const [newDispute, setNewDispute] = useState<Partial<Dispute>>({
    title: '',
    description: '',
    type: 'other',
    category: 'technical',
    priority: 'medium',
    tags: [],
    evidence: []
  });

  const [newMessage, setNewMessage] = useState('');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted': return 'bg-blue-100 text-blue-800';
      case 'under_review': return 'bg-yellow-100 text-yellow-800';
      case 'investigating': return 'bg-orange-100 text-orange-800';
      case 'mediation': return 'bg-purple-100 text-purple-800';
      case 'arbitration': return 'bg-red-100 text-red-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-600';
      case 'high': return 'text-orange-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const filteredDisputes = disputes.filter(dispute => {
    const matchesStatus = filterStatus === 'all' || dispute.status === filterStatus;
    const matchesType = filterType === 'all' || dispute.type === filterType;
    const matchesSearch = dispute.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         dispute.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Role-based filtering
    if (userRole === 'user') {
      return (dispute.submittedBy.id === userId || dispute.respondent?.id === userId) && 
             matchesStatus && matchesType && matchesSearch;
    } else if (userRole === 'mediator' || userRole === 'arbitrator') {
      return dispute.assignedTo?.id === userId && matchesStatus && matchesType && matchesSearch;
    }
    
    return matchesStatus && matchesType && matchesSearch;
  });

  const handleSubmitDispute = async () => {
    setIsLoading(true);
    try {
      const dispute: Partial<Dispute> = {
        ...newDispute,
        submittedBy: {
          id: userId || 'current-user',
          name: 'Current User',
          email: 'user@example.com',
          role: userRole
        },
        status: 'submitted',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        timeline: [
          {
            id: 'timeline-new',
            type: 'created',
            description: 'Dispute submitted',
            timestamp: new Date().toISOString(),
            actor: 'Current User'
          }
        ],
        messages: [],
        evidence: []
      };

      setDisputes(prev => [...prev, { ...dispute, id: `dispute-${Date.now()}` } as Dispute]);
      onDisputeSubmit?.(dispute);
      setNewDispute({ title: '', description: '', type: 'other', category: 'technical', priority: 'medium', tags: [], evidence: [] });
      setShowNewDisputeForm(false);
      setActiveTab('disputes');
    } catch (error) {
      console.error('Error submitting dispute:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (disputeId: string) => {
    if (!newMessage.trim()) return;

    const message: DisputeMessage = {
      id: `msg-${Date.now()}`,
      senderId: userId || 'current-user',
      senderName: 'Current User',
      senderRole: userRole,
      content: newMessage,
      timestamp: new Date().toISOString(),
      type: 'comment',
      isPrivate: false
    };

    setDisputes(prev => 
      prev.map(dispute => 
        dispute.id === disputeId 
          ? { ...dispute, messages: [...dispute.messages, message] }
          : dispute
      )
    );

    setNewMessage('');
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Scale className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Disputes</p>
              <p className="text-2xl font-bold text-gray-900">{disputeStats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Pending</p>
              <p className="text-2xl font-bold text-gray-900">{disputeStats.pending}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Resolved</p>
              <p className="text-2xl font-bold text-gray-900">{disputeStats.resolved}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Timer className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Avg. Resolution</p>
              <p className="text-2xl font-bold text-gray-900">{disputeStats.averageResolutionTime}h</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Disputes */}
      <div className="bg-white rounded-lg border">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Recent Disputes</h3>
            <button 
              onClick={() => setActiveTab('disputes')}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              View All
            </button>
          </div>
        </div>
        <div className="divide-y">
          {filteredDisputes.slice(0, 5).map((dispute) => (
            <div key={dispute.id} className="p-4 hover:bg-gray-50 cursor-pointer"
                 onClick={() => setSelectedDispute(dispute.id)}>
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(dispute.status)}`}>
                      {dispute.status.replace('_', ' ')}
                    </span>
                    <span className={`text-sm font-medium ${getPriorityColor(dispute.priority)}`}>
                      {dispute.priority.toUpperCase()}
                    </span>
                  </div>
                  <h4 className="text-sm font-medium text-gray-900">{dispute.title}</h4>
                  <p className="text-sm text-gray-600 mt-1">{dispute.description.substring(0, 100)}...</p>
                  <div className="flex items-center text-xs text-gray-500 mt-2">
                    <User className="w-3 h-3 mr-1" />
                    {dispute.submittedBy.name}
                    <Calendar className="w-3 h-3 ml-3 mr-1" />
                    {new Date(dispute.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dispute Types Chart */}
      <div className="bg-white rounded-lg border">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Disputes by Type</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {Object.entries(disputeStats.byType).map(([type, count]) => (
              <div key={type} className="flex items-center justify-between">
                <span className="text-sm text-gray-600 capitalize">{type.replace('_', ' ')}</span>
                <div className="flex items-center space-x-3">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${(count / disputeStats.total) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-gray-900 w-8">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderDisputesTab = () => (
    <div className="space-y-6">
      {/* Filters and Search */}
      <div className="bg-white p-4 rounded-lg border">
        <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search disputes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="submitted">Submitted</option>
              <option value="under_review">Under Review</option>
              <option value="investigating">Investigating</option>
              <option value="mediation">Mediation</option>
              <option value="arbitration">Arbitration</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Types</option>
              <option value="asset_verification">Asset Verification</option>
              <option value="transaction">Transaction</option>
              <option value="validator_performance">Validator Performance</option>
              <option value="platform_issue">Platform Issue</option>
              <option value="other">Other</option>
            </select>
            {userRole === 'user' && (
              <button
                onClick={() => setShowNewDisputeForm(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
              >
                <Plus className="w-4 h-4 mr-2" />
                New Dispute
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Disputes List */}
      <div className="bg-white rounded-lg border">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">
            Disputes ({filteredDisputes.length})
          </h3>
        </div>
        <div className="divide-y">
          {filteredDisputes.map((dispute) => (
            <div key={dispute.id} className="p-6 hover:bg-gray-50 cursor-pointer"
                 onClick={() => setSelectedDispute(dispute.id)}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(dispute.status)}`}>
                      {dispute.status.replace('_', ' ')}
                    </span>
                    <span className={`text-sm font-medium ${getPriorityColor(dispute.priority)}`}>
                      {dispute.priority.toUpperCase()}
                    </span>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      {dispute.type.replace('_', ' ')}
                    </span>
                  </div>
                  <h4 className="text-lg font-medium text-gray-900 mb-2">{dispute.title}</h4>
                  <p className="text-gray-600 mb-3">{dispute.description}</p>
                  <div className="flex items-center space-x-6 text-sm text-gray-500">
                    <div className="flex items-center">
                      <User className="w-4 h-4 mr-1" />
                      {dispute.submittedBy.name}
                    </div>
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      {new Date(dispute.createdAt).toLocaleDateString()}
                    </div>
                    {dispute.assignedTo && (
                      <div className="flex items-center">
                        <Gavel className="w-4 h-4 mr-1" />
                        {dispute.assignedTo.name}
                      </div>
                    )}
                    <div className="flex items-center">
                      <MessageCircle className="w-4 h-4 mr-1" />
                      {dispute.messages.length} messages
                    </div>
                  </div>
                  {dispute.tags.length > 0 && (
                    <div className="flex items-center space-x-2 mt-3">
                      <Tag className="w-3 h-3 text-gray-400" />
                      {dispute.tags.map((tag, index) => (
                        <span key={index} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center space-x-2">
                  <button className="p-2 text-gray-400 hover:text-gray-600">
                    <Eye className="w-4 h-4" />
                  </button>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderNewDisputeForm = () => (
    <div className="bg-white rounded-lg border">
      <div className="p-6 border-b">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Submit New Dispute</h3>
          <button 
            onClick={() => setShowNewDisputeForm(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            <XCircle className="w-5 h-5" />
          </button>
        </div>
      </div>
      <div className="p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Dispute Title *
          </label>
          <input
            type="text"
            value={newDispute.title}
            onChange={(e) => setNewDispute(prev => ({ ...prev, title: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Brief description of the issue"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dispute Type *
            </label>
            <select
              value={newDispute.type}
              onChange={(e) => setNewDispute(prev => ({ ...prev, type: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="asset_verification">Asset Verification</option>
              <option value="transaction">Transaction</option>
              <option value="validator_performance">Validator Performance</option>
              <option value="platform_issue">Platform Issue</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category *
            </label>
            <select
              value={newDispute.category}
              onChange={(e) => setNewDispute(prev => ({ ...prev, category: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="technical">Technical</option>
              <option value="financial">Financial</option>
              <option value="compliance">Compliance</option>
              <option value="conduct">Conduct</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priority *
            </label>
            <select
              value={newDispute.priority}
              onChange={(e) => setNewDispute(prev => ({ ...prev, priority: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description *
          </label>
          <textarea
            value={newDispute.description}
            onChange={(e) => setNewDispute(prev => ({ ...prev, description: e.target.value }))}
            rows={6}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Detailed description of the dispute, including relevant facts and what resolution you're seeking"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Related Asset/Transaction ID (Optional)
          </label>
          <input
            type="text"
            value={newDispute.relatedAssetId || ''}
            onChange={(e) => setNewDispute(prev => ({ ...prev, relatedAssetId: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Asset ID or Transaction ID if applicable"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Evidence (Optional)
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-600 mb-2">Upload supporting documents or evidence</p>
            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
              Choose Files
            </button>
          </div>
        </div>

        <div className="flex justify-end space-x-4">
          <button
            onClick={() => setShowNewDisputeForm(false)}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmitDispute}
            disabled={!newDispute.title || !newDispute.description || isLoading}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Submitting...' : 'Submit Dispute'}
          </button>
        </div>
      </div>
    </div>
  );

  const renderDisputeDetail = () => {
    const dispute = disputes.find(d => d.id === selectedDispute);
    if (!dispute) return null;

    return (
      <div className="bg-white rounded-lg border">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{dispute.title}</h3>
              <div className="flex items-center space-x-3 mt-2">
                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(dispute.status)}`}>
                  {dispute.status.replace('_', ' ')}
                </span>
                <span className={`text-sm font-medium ${getPriorityColor(dispute.priority)}`}>
                  {dispute.priority.toUpperCase()}
                </span>
              </div>
            </div>
            <button 
              onClick={() => setSelectedDispute(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h4 className="text-md font-medium text-gray-900 mb-2">Description</h4>
            <p className="text-gray-600">{dispute.description}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-md font-medium text-gray-900 mb-2">Dispute Details</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Type:</span>
                  <span className="text-gray-900">{dispute.type.replace('_', ' ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Category:</span>
                  <span className="text-gray-900">{dispute.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Created:</span>
                  <span className="text-gray-900">{new Date(dispute.createdAt).toLocaleDateString()}</span>
                </div>
                {dispute.deadline && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Deadline:</span>
                    <span className="text-gray-900">{new Date(dispute.deadline).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h4 className="text-md font-medium text-gray-900 mb-2">Participants</h4>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-gray-500">Submitted by:</span>
                  <div className="text-gray-900">{dispute.submittedBy.name} ({dispute.submittedBy.role})</div>
                </div>
                {dispute.respondent && (
                  <div>
                    <span className="text-gray-500">Respondent:</span>
                    <div className="text-gray-900">{dispute.respondent.name} ({dispute.respondent.role})</div>
                  </div>
                )}
                {dispute.assignedTo && (
                  <div>
                    <span className="text-gray-500">Assigned to:</span>
                    <div className="text-gray-900">{dispute.assignedTo.name} ({dispute.assignedTo.role})</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Messages */}
          <div>
            <h4 className="text-md font-medium text-gray-900 mb-4">Messages</h4>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {dispute.messages.map((message) => (
                <div key={message.id} className="flex space-x-3">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                      <User className="w-4 h-4 text-gray-600" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-900">{message.senderName}</span>
                      <span className="text-xs text-gray-500">{message.senderRole}</span>
                      <span className="text-xs text-gray-500">
                        {new Date(message.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{message.content}</p>
                  </div>
                </div>
              ))}
            </div>
            
            {/* New Message Input */}
            <div className="mt-4 border-t pt-4">
              <div className="flex space-x-3">
                <div className="flex-1">
                  <textarea
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Add a message..."
                  />
                </div>
                <button
                  onClick={() => handleSendMessage(dispute.id)}
                  disabled={!newMessage.trim()}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <Scale className="w-8 h-8 mr-3 text-blue-600" />
            Dispute Resolution
          </h1>
          <p className="text-gray-600 mt-1">Manage disputes and resolution processes</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: TrendingUp },
            { id: 'disputes', label: 'All Disputes', icon: Scale },
            ...(userRole !== 'user' ? [{ id: 'assigned', label: 'Assigned to Me', icon: Users }] : []),
            { id: 'stats', label: 'Statistics', icon: TrendingUp }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                activeTab === id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon className="w-4 h-4 mr-2" />
              {label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {selectedDispute ? (
        renderDisputeDetail()
      ) : showNewDisputeForm ? (
        renderNewDisputeForm()
      ) : (
        <>
          {activeTab === 'overview' && renderOverviewTab()}
          {activeTab === 'disputes' && renderDisputesTab()}
          {activeTab === 'assigned' && renderDisputesTab()}
          {activeTab === 'stats' && renderOverviewTab()}
        </>
      )}
    </div>
  );
};

export default DisputeResolution;
