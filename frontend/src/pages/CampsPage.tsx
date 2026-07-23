import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RiAddLine, RiEditLine, RiDeleteBinLine, RiHomeHeartLine, RiStethoscopeLine } from 'react-icons/ri';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { campService, conflictService } from '../services/entity.service';
import { ReliefCamp, Conflict } from '../types';
import { formatNumber, getFoodStatusColor } from '../utils';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CampsPage = () => {
  const [camps, setCamps] = useState<ReliefCamp[]>([]);
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({ food_supply_status: '', conflict_id: '' });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCamp, setEditingCamp] = useState<ReliefCamp | null>(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: 0, name: '' });

  const [formData, setFormData] = useState({
    name: '', location: '', capacity: 0, current_occupancy: 0,
    medical_support: false, food_supply_status: 'Adequate', conflict_id: ''
  });

  const { isAdmin, isNGO } = useAuth();
  const canEdit = isAdmin || isNGO;

  useEffect(() => {
    fetchCamps();
    fetchConflicts();
  }, [currentPage, searchQuery, filters]);

  const fetchCamps = async () => {
    try {
      setLoading(true);
      const params: any = { page: currentPage, limit: 10 };
      if (searchQuery) params.search = searchQuery;
      if (filters.food_supply_status) params.food_supply_status = filters.food_supply_status;
      if (filters.conflict_id) params.conflict_id = filters.conflict_id;

      const response = await campService.getAll(params);
      if (response.success) {
        setCamps(response.data);
        setPagination(response.pagination);
      }
    } catch (error) {
      toast.error('Failed to load camps');
    } finally {
      setLoading(false);
    }
  };

  const fetchConflicts = async () => {
    try {
      const response = await conflictService.getAll({ limit: 100 });
      if (response.success) setConflicts(response.data);
    } catch (error) {
      console.error('Failed to load conflicts');
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = { ...formData, capacity: parseInt(formData.capacity as any), current_occupancy: parseInt(formData.current_occupancy as any), conflict_id: parseInt(formData.conflict_id as any) };
      if (editingCamp) {
        await campService.update(editingCamp.id, data);
        toast.success('Camp updated successfully');
      } else {
        await campService.create(data);
        toast.success('Camp created successfully');
      }
      setIsModalOpen(false);
      setEditingCamp(null);
      resetForm();
      fetchCamps();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async () => {
    try {
      await campService.delete(deleteDialog.id);
      toast.success('Camp deleted successfully');
      setDeleteDialog({ open: false, id: 0, name: '' });
      fetchCamps();
    } catch (error) {
      toast.error('Failed to delete camp');
    }
  };

  const openEditModal = (camp: ReliefCamp) => {
    setEditingCamp(camp);
    setFormData({
      name: camp.name, location: camp.location, capacity: camp.capacity,
      current_occupancy: camp.current_occupancy, medical_support: camp.medical_support,
      food_supply_status: camp.food_supply_status, conflict_id: String(camp.conflict_id)
    });
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingCamp(null);
    resetForm();
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({ name: '', location: '', capacity: 0, current_occupancy: 0, medical_support: false, food_supply_status: 'Adequate', conflict_id: '' });
  };

  const columns = [
    { key: 'name', label: 'Camp Name', render: (v: string, row: ReliefCamp) => (
      <div>
        <p className="font-medium text-navy-950">{v}</p>
        <p className="text-xs text-slate-500">{row.location}</p>
      </div>
    )},
    { key: 'capacity', label: 'Capacity', render: (v: number, row: ReliefCamp) => (
      <div>
        <p className="text-sm font-medium">{formatNumber(v)}</p>
        <div className="w-24 h-1.5 bg-slate-100 rounded-full mt-1">
          <div 
            className="h-full rounded-full bg-navy-500" 
            style={{ width: `${Math.min((row.current_occupancy / v) * 100, 100)}%` }}
          />
        </div>
      </div>
    )},
    { key: 'current_occupancy', label: 'Occupancy', render: (v: number, row: ReliefCamp) => (
      <span className="text-sm">{formatNumber(v)} ({row.occupancy_percentage}%)</span>
    )},
    { key: 'food_supply_status', label: 'Food Status', render: (v: string) => (
      <span className={`badge ${getFoodStatusColor(v)}`}>{v}</span>
    )},
    { key: 'medical_support', label: 'Medical', render: (v: boolean) => (
      v ? <span className="badge badge-success flex items-center gap-1"><RiStethoscopeLine className="w-3 h-3"/> Yes</span> : <span className="badge badge-pending">No</span>
    )},
    { key: 'conflict_name', label: 'Conflict', render: (v: string) => (
      <span className="text-sm text-slate-600">{v || 'N/A'}</span>
    )},
  ];

  return (
    <div className="page-container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="section-title">Relief Camps</h1>
          <p className="section-subtitle">Manage refugee camps and shelters</p>
        </div>
        {canEdit && (
          <button onClick={openCreateModal} className="btn-primary inline-flex items-center gap-2">
            <RiAddLine className="w-4 h-4" />
            Add Camp
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <select
          value={filters.food_supply_status}
          onChange={(e) => { setFilters(prev => ({ ...prev, food_supply_status: e.target.value })); setCurrentPage(1); }}
          className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500"
        >
          <option value="">All Food Status</option>
          <option value="Adequate">Adequate</option>
          <option value="Low">Low</option>
          <option value="Critical">Critical</option>
          <option value="None">None</option>
        </select>
        <select
          value={filters.conflict_id}
          onChange={(e) => { setFilters(prev => ({ ...prev, conflict_id: e.target.value })); setCurrentPage(1); }}
          className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500"
        >
          <option value="">All Conflicts</option>
          {conflicts.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <DataTable
        columns={columns}
        data={camps}
        pagination={pagination}
        onPageChange={setCurrentPage}
        onSearch={handleSearch}
        searchPlaceholder="Search camps..."
        loading={loading}
        emptyMessage="No camps found"
        actions={canEdit ? (row: ReliefCamp) => (
          <>
            <button onClick={() => openEditModal(row)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
              <RiEditLine className="w-4 h-4" />
            </button>
            {isAdmin && (
              <button onClick={() => setDeleteDialog({ open: true, id: row.id, name: row.name })} className="p-1.5 text-emergency-red hover:bg-red-50 rounded-lg transition-colors">
                <RiDeleteBinLine className="w-4 h-4" />
              </button>
            )}
          </>
        ) : undefined}
      />

      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingCamp(null); }} title={editingCamp ? 'Edit Camp' : 'Add New Camp'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Camp Name *</label>
              <input type="text" value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Location *</label>
              <input type="text" value={formData.location} onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Capacity *</label>
              <input type="number" min="1" value={formData.capacity} onChange={(e) => setFormData(prev => ({ ...prev, capacity: parseInt(e.target.value) || 0 }))} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Current Occupancy</label>
              <input type="number" min="0" value={formData.current_occupancy} onChange={(e) => setFormData(prev => ({ ...prev, current_occupancy: parseInt(e.target.value) || 0 }))} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Food Supply Status *</label>
              <select value={formData.food_supply_status} onChange={(e) => setFormData(prev => ({ ...prev, food_supply_status: e.target.value }))} className="input-field" required>
                <option value="Adequate">Adequate</option>
                <option value="Low">Low</option>
                <option value="Critical">Critical</option>
                <option value="None">None</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Conflict *</label>
              <select value={formData.conflict_id} onChange={(e) => setFormData(prev => ({ ...prev, conflict_id: e.target.value }))} className="input-field" required>
                <option value="">Select Conflict</option>
                {conflicts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2 md:col-span-2">
              <input type="checkbox" id="medical" checked={formData.medical_support} onChange={(e) => setFormData(prev => ({ ...prev, medical_support: e.target.checked }))} className="w-4 h-4 text-navy-950 rounded" />
              <label htmlFor="medical" className="text-sm text-slate-700">Medical Support Available</label>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{editingCamp ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: 0, name: '' })} onConfirm={handleDelete} title="Delete Camp" message={`Delete "${deleteDialog.name}"? This will remove all associated refugees and data.`} type="danger" />
    </div>
  );
};

export default CampsPage;
