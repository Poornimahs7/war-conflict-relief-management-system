import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RiAddLine, RiEditLine, RiDeleteBinLine, RiFirstAidKitLine, RiErrorWarningLine, RiCheckLine } from 'react-icons/ri';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { emergencyService, campService } from '../services/entity.service';
import { EmergencyRequest, ReliefCamp } from '../types';
import { formatDate, getUrgencyColor, getStatusColor, truncateText } from '../utils';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const EmergencyPage = () => {
  const [requests, setRequests] = useState<EmergencyRequest[]>([]);
  const [camps, setCamps] = useState<ReliefCamp[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({ urgency_level: '', status: '' });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRequest, setEditingRequest] = useState<EmergencyRequest | null>(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: 0, name: '' });

  const [formData, setFormData] = useState({
    request_type: '', urgency_level: 'Medium', description: '', request_date: '', status: 'Pending', camp_id: ''
  });

  const { isAdmin, isNGO, isVolunteer } = useAuth();
  const canEdit = isAdmin || isNGO || isVolunteer;
  const canDelete = isAdmin;

  useEffect(() => {
    fetchRequests();
    fetchCamps();
  }, [currentPage, searchQuery, filters]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const params: any = { page: currentPage, limit: 10 };
      if (searchQuery) params.search = searchQuery;
      if (filters.urgency_level) params.urgency_level = filters.urgency_level;
      if (filters.status) params.status = filters.status;

      const response = await emergencyService.getAll(params);
      if (response.success) {
        setRequests(response.data);
        setPagination(response.pagination);
      }
    } catch (error) {
      toast.error('Failed to load emergency requests');
    } finally {
      setLoading(false);
    }
  };

  const fetchCamps = async () => {
    try {
      const response = await campService.getAll({ limit: 100 });
      if (response.success) setCamps(response.data);
    } catch (error) {
      console.error('Failed to load camps');
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = { ...formData, camp_id: parseInt(formData.camp_id as any) };
      if (editingRequest) {
        await emergencyService.update(editingRequest.id, data);
        toast.success('Request updated');
      } else {
        await emergencyService.create(data);
        toast.success('Emergency request created');
      }
      setIsModalOpen(false);
      setEditingRequest(null);
      resetForm();
      fetchRequests();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async () => {
    try {
      await emergencyService.delete(deleteDialog.id);
      toast.success('Request deleted');
      setDeleteDialog({ open: false, id: 0, name: '' });
      fetchRequests();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const openEditModal = (request: EmergencyRequest) => {
    setEditingRequest(request);
    setFormData({
      request_type: request.request_type, urgency_level: request.urgency_level,
      description: request.description, request_date: request.request_date,
      status: request.status, camp_id: String(request.camp_id)
    });
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingRequest(null);
    resetForm();
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({ request_type: '', urgency_level: 'Medium', description: '', request_date: new Date().toISOString().split('T')[0], status: 'Pending', camp_id: '' });
  };

  const columns = [
    { key: 'request_type', label: 'Request', render: (v: string, row: EmergencyRequest) => (
      <div>
        <div className="flex items-center gap-2">
          <RiFirstAidKitLine className={`w-4 h-4 ${row.urgency_level === 'Critical' ? 'text-emergency-red' : 'text-navy-500'}`} />
          <span className="font-medium text-navy-950">{v}</span>
        </div>
        <p className="text-xs text-slate-500 mt-1">{truncateText(row.description, 60)}</p>
      </div>
    )},
    { key: 'urgency_level', label: 'Urgency', render: (v: string) => (
      <span className={`badge ${getUrgencyColor(v)}`}>{v}</span>
    )},
    { key: 'status', label: 'Status', render: (v: string) => (
      <span className={`badge ${getStatusColor(v)}`}>{v}</span>
    )},
    { key: 'camp_name', label: 'Camp', render: (v: string, row: EmergencyRequest) => (
      <div>
        <p className="text-sm">{v || 'N/A'}</p>
        <p className="text-xs text-slate-500">{row.camp_location}</p>
      </div>
    )},
    { key: 'request_date', label: 'Date', render: (v: string) => formatDate(v) },
  ];

  return (
    <div className="page-container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="section-title">Emergency Requests</h1>
          <p className="section-subtitle">Track and manage critical emergency requests</p>
        </div>
        {canEdit && (
          <button onClick={openCreateModal} className="btn-primary inline-flex items-center gap-2">
            <RiAddLine className="w-4 h-4" />
            New Request
          </button>
        )}
      </div>

      {/* Critical Alert Banner */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mb-6 p-4 bg-emergency-red/10 border border-emergency-red/20 rounded-xl flex items-center gap-3"
      >
        <RiErrorWarningLine className="w-6 h-6 text-emergency-red flex-shrink-0" />
        <div>
          <p className="font-semibold text-emergency-red text-sm">Critical Priority Protocol Active</p>
          <p className="text-xs text-emergency-red/80">Critical and High urgency requests are displayed first. Immediate response required.</p>
        </div>
      </motion.div>

      <div className="flex flex-wrap gap-3 mb-6">
        <select value={filters.urgency_level} onChange={(e) => { setFilters(prev => ({ ...prev, urgency_level: e.target.value })); setCurrentPage(1); }} className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500">
          <option value="">All Urgency</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <select value={filters.status} onChange={(e) => { setFilters(prev => ({ ...prev, status: e.target.value })); setCurrentPage(1); }} className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500">
          <option value="">All Status</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <DataTable columns={columns} data={requests} pagination={pagination} onPageChange={setCurrentPage} onSearch={handleSearch} searchPlaceholder="Search requests..." loading={loading} emptyMessage="No emergency requests found" actions={canEdit ? (row: EmergencyRequest) => (
        <>
          <button onClick={() => openEditModal(row)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><RiEditLine className="w-4 h-4" /></button>
          {canDelete && <button onClick={() => setDeleteDialog({ open: true, id: row.id, name: row.request_type })} className="p-1.5 text-emergency-red hover:bg-red-50 rounded-lg transition-colors"><RiDeleteBinLine className="w-4 h-4" /></button>}
        </>
      ) : undefined} />

      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingRequest(null); }} title={editingRequest ? 'Edit Request' : 'New Emergency Request'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Request Type *</label>
              <input type="text" value={formData.request_type} onChange={(e) => setFormData(prev => ({ ...prev, request_type: e.target.value }))} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Urgency Level *</label>
              <select value={formData.urgency_level} onChange={(e) => setFormData(prev => ({ ...prev, urgency_level: e.target.value }))} className="input-field" required>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Status *</label>
              <select value={formData.status} onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))} className="input-field" required>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Request Date *</label>
              <input type="date" value={formData.request_date} onChange={(e) => setFormData(prev => ({ ...prev, request_date: e.target.value }))} className="input-field" required />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Camp *</label>
              <select value={formData.camp_id} onChange={(e) => setFormData(prev => ({ ...prev, camp_id: e.target.value }))} className="input-field" required>
                <option value="">Select Camp</option>
                {camps.map(c => <option key={c.id} value={c.id}>{c.name} - {c.location}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Description * (min 10 chars)</label>
              <textarea value={formData.description} onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))} className="input-field min-h-[100px]" placeholder="Describe the emergency situation in detail..." required minLength={10} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{editingRequest ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: 0, name: '' })} onConfirm={handleDelete} title="Delete Request" message={`Remove emergency request "${deleteDialog.name}"?`} type="danger" />
    </div>
  );
};

export default EmergencyPage;
