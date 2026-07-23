import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  RiAddLine, 
  RiEditLine, 
  RiDeleteBinLine, 
  RiFilterLine,
  RiAlertLine
} from 'react-icons/ri';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { conflictService } from '../services/entity.service';
import { Conflict } from '../types';
import { formatDate, getSeverityColor, getStatusColor, formatNumber } from '../utils';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ConflictsPage = () => {
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({ severity: '', status: '' });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingConflict, setEditingConflict] = useState<Conflict | null>(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: 0, name: '' });

  const [formData, setFormData] = useState({
    name: '', region: '', country: '', start_date: '', end_date: '', 
    severity: 'Medium', status: 'Active', affected_population: 0
  });

  const { isAdmin } = useAuth();

  useEffect(() => {
    fetchConflicts();
  }, [currentPage, searchQuery, filters]);

  const fetchConflicts = async () => {
    try {
      setLoading(true);
      const params: any = { page: currentPage, limit: 10 };
      if (searchQuery) params.search = searchQuery;
      if (filters.severity) params.severity = filters.severity;
      if (filters.status) params.status = filters.status;

      const response = await conflictService.getAll(params);
      if (response.success) {
        setConflicts(response.data);
        setPagination(response.pagination);
      }
    } catch (error) {
      toast.error('Failed to load conflicts');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingConflict) {
        await conflictService.update(editingConflict.id, formData);
        toast.success('Conflict updated successfully');
      } else {
        await conflictService.create(formData);
        toast.success('Conflict created successfully');
      }
      setIsModalOpen(false);
      setEditingConflict(null);
      resetForm();
      fetchConflicts();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async () => {
    try {
      await conflictService.delete(deleteDialog.id);
      toast.success('Conflict deleted successfully');
      setDeleteDialog({ open: false, id: 0, name: '' });
      fetchConflicts();
    } catch (error) {
      toast.error('Failed to delete conflict');
    }
  };

  const openEditModal = (conflict: Conflict) => {
    setEditingConflict(conflict);
    setFormData({
      name: conflict.name,
      region: conflict.region,
      country: conflict.country,
      start_date: conflict.start_date,
      end_date: conflict.end_date || '',
      severity: conflict.severity,
      status: conflict.status,
      affected_population: conflict.affected_population
    });
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingConflict(null);
    resetForm();
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '', region: '', country: '', start_date: '', end_date: '', 
      severity: 'Medium', status: 'Active', affected_population: 0
    });
  };

  const columns = [
    { key: 'name', label: 'Conflict Name', render: (v: string, row: Conflict) => (
      <div>
        <p className="font-medium text-navy-950">{v}</p>
        <p className="text-xs text-slate-500">{row.region}, {row.country}</p>
      </div>
    )},
    { key: 'severity', label: 'Severity', render: (v: string) => (
      <span className={`badge ${getSeverityColor(v)}`}>{v}</span>
    )},
    { key: 'status', label: 'Status', render: (v: string) => (
      <span className={`badge ${getStatusColor(v)}`}>{v}</span>
    )},
    { key: 'affected_population', label: 'Affected', render: (v: number) => formatNumber(v) },
    { key: 'start_date', label: 'Start Date', render: (v: string) => formatDate(v) },
    { key: 'camp_count', label: 'Camps', render: (v: number) => (
      <span className="text-sm font-medium text-navy-950">{v || 0}</span>
    )},
  ];

  return (
    <div className="page-container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="section-title">Conflict Management</h1>
          <p className="section-subtitle">Manage active conflicts and war zones</p>
        </div>
        {isAdmin && (
          <button onClick={openCreateModal} className="btn-primary inline-flex items-center gap-2">
            <RiAddLine className="w-4 h-4" />
            Add Conflict
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <select
          value={filters.severity}
          onChange={(e) => { setFilters(prev => ({ ...prev, severity: e.target.value })); setCurrentPage(1); }}
          className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500"
        >
          <option value="">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <select
          value={filters.status}
          onChange={(e) => { setFilters(prev => ({ ...prev, status: e.target.value })); setCurrentPage(1); }}
          className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500"
        >
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Resolved">Resolved</option>
          <option value="Escalating">Escalating</option>
          <option value="Contained">Contained</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        data={conflicts}
        pagination={pagination}
        onPageChange={setCurrentPage}
        onSearch={handleSearch}
        searchPlaceholder="Search conflicts..."
        loading={loading}
        emptyMessage="No conflicts found"
        actions={isAdmin ? (row: Conflict) => (
          <>
            <button 
              onClick={() => openEditModal(row)}
              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Edit"
            >
              <RiEditLine className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setDeleteDialog({ open: true, id: row.id, name: row.name })}
              className="p-1.5 text-emergency-red hover:bg-red-50 rounded-lg transition-colors"
              title="Delete"
            >
              <RiDeleteBinLine className="w-4 h-4" />
            </button>
          </>
        ) : undefined}
      />

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingConflict(null); }}
        title={editingConflict ? 'Edit Conflict' : 'Add New Conflict'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Conflict Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Region *</label>
              <input
                type="text"
                value={formData.region}
                onChange={(e) => setFormData(prev => ({ ...prev, region: e.target.value }))}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Country *</label>
              <input
                type="text"
                value={formData.country}
                onChange={(e) => setFormData(prev => ({ ...prev, country: e.target.value }))}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Start Date *</label>
              <input
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
              <input
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData(prev => ({ ...prev, end_date: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Severity *</label>
              <select
                value={formData.severity}
                onChange={(e) => setFormData(prev => ({ ...prev, severity: e.target.value }))}
                className="input-field"
                required
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Status *</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                className="input-field"
                required
              >
                <option value="Active">Active</option>
                <option value="Resolved">Resolved</option>
                <option value="Escalating">Escalating</option>
                <option value="Contained">Contained</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Affected Population *</label>
              <input
                type="number"
                min="0"
                value={formData.affected_population}
                onChange={(e) => setFormData(prev => ({ ...prev, affected_population: parseInt(e.target.value) || 0 }))}
                className="input-field"
                required
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingConflict ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, id: 0, name: '' })}
        onConfirm={handleDelete}
        title="Delete Conflict"
        message={`Are you sure you want to delete "${deleteDialog.name}"? This action cannot be undone and will remove all associated camps and data.`}
        type="danger"
      />
    </div>
  );
};

export default ConflictsPage;
