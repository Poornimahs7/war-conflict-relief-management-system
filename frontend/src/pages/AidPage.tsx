import { useState, useEffect } from 'react';
import { RiAddLine, RiEditLine, RiDeleteBinLine, RiHandHeartLine } from 'react-icons/ri';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { aidService, campService } from '../services/entity.service';
import { AidDistribution, ReliefCamp } from '../types';
import { formatDate, formatNumber } from '../utils';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const AidPage = () => {
  const [aidList, setAidList] = useState<AidDistribution[]>([]);
  const [camps, setCamps] = useState<ReliefCamp[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({ aid_type: '', camp_id: '' });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAid, setEditingAid] = useState<AidDistribution | null>(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: 0, name: '' });

  const [formData, setFormData] = useState({
    aid_type: '', quantity: 0, distribution_date: '', distributed_by: '', camp_id: ''
  });

  const { isAdmin, isNGO } = useAuth();
  const canEdit = isAdmin || isNGO;

  useEffect(() => {
    fetchAid();
    fetchCamps();
  }, [currentPage, searchQuery, filters]);

  const fetchAid = async () => {
    try {
      setLoading(true);
      const params: any = { page: currentPage, limit: 10 };
      if (searchQuery) params.search = searchQuery;
      if (filters.aid_type) params.aid_type = filters.aid_type;
      if (filters.camp_id) params.camp_id = filters.camp_id;

      const response = await aidService.getAll(params);
      if (response.success) {
        setAidList(response.data);
        setPagination(response.pagination);
      }
    } catch (error) {
      toast.error('Failed to load aid distributions');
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
      const data = { ...formData, quantity: parseFloat(formData.quantity as any), camp_id: parseInt(formData.camp_id as any) };
      if (editingAid) {
        await aidService.update(editingAid.id, data);
        toast.success('Aid distribution updated');
      } else {
        await aidService.create(data);
        toast.success('Aid distribution recorded');
      }
      setIsModalOpen(false);
      setEditingAid(null);
      resetForm();
      fetchAid();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async () => {
    try {
      await aidService.delete(deleteDialog.id);
      toast.success('Aid record deleted');
      setDeleteDialog({ open: false, id: 0, name: '' });
      fetchAid();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const openEditModal = (aid: AidDistribution) => {
    setEditingAid(aid);
    setFormData({
      aid_type: aid.aid_type, quantity: aid.quantity, distribution_date: aid.distribution_date,
      distributed_by: aid.distributed_by, camp_id: String(aid.camp_id)
    });
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingAid(null);
    resetForm();
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({ aid_type: '', quantity: 0, distribution_date: new Date().toISOString().split('T')[0], distributed_by: '', camp_id: '' });
  };

  const columns = [
    { key: 'aid_type', label: 'Aid Type', render: (v: string) => (
      <div className="flex items-center gap-2">
        <RiHandHeartLine className="w-4 h-4 text-success-green" />
        <span className="font-medium text-navy-950">{v}</span>
      </div>
    )},
    { key: 'quantity', label: 'Quantity', render: (v: number) => (
      <span className="text-sm font-semibold text-navy-950">{formatNumber(v)}</span>
    )},
    { key: 'distribution_date', label: 'Date', render: (v: string) => formatDate(v) },
    { key: 'distributed_by', label: 'Distributed By', render: (v: string) => <span className="text-sm text-slate-600">{v}</span> },
    { key: 'camp_name', label: 'Camp', render: (v: string, row: AidDistribution) => (
      <div>
        <p className="text-sm">{v || 'N/A'}</p>
        <p className="text-xs text-slate-500">{row.camp_location}</p>
      </div>
    )},
  ];

  return (
    <div className="page-container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="section-title">Aid Distribution</h1>
          <p className="section-subtitle">Track and manage humanitarian aid deliveries</p>
        </div>
        {canEdit && (
          <button onClick={openCreateModal} className="btn-primary inline-flex items-center gap-2">
            <RiAddLine className="w-4 h-4" />
            Record Aid
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <select value={filters.aid_type} onChange={(e) => { setFilters(prev => ({ ...prev, aid_type: e.target.value })); setCurrentPage(1); }} className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500">
          <option value="">All Aid Types</option>
          <option value="Food Rations">Food Rations</option>
          <option value="Medical Supplies">Medical Supplies</option>
          <option value="Water & Sanitation">Water & Sanitation</option>
          <option value="Shelter Kits">Shelter Kits</option>
        </select>
        <select value={filters.camp_id} onChange={(e) => { setFilters(prev => ({ ...prev, camp_id: e.target.value })); setCurrentPage(1); }} className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500">
          <option value="">All Camps</option>
          {camps.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <DataTable columns={columns} data={aidList} pagination={pagination} onPageChange={setCurrentPage} onSearch={handleSearch} searchPlaceholder="Search aid records..." loading={loading} emptyMessage="No aid distributions found" actions={canEdit ? (row: AidDistribution) => (
        <>
          <button onClick={() => openEditModal(row)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><RiEditLine className="w-4 h-4" /></button>
          {isAdmin && <button onClick={() => setDeleteDialog({ open: true, id: row.id, name: row.aid_type })} className="p-1.5 text-emergency-red hover:bg-red-50 rounded-lg transition-colors"><RiDeleteBinLine className="w-4 h-4" /></button>}
        </>
      ) : undefined} />

      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingAid(null); }} title={editingAid ? 'Edit Aid Record' : 'Record New Aid Distribution'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Aid Type *</label>
              <input type="text" value={formData.aid_type} onChange={(e) => setFormData(prev => ({ ...prev, aid_type: e.target.value }))} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Quantity *</label>
              <input type="number" min="0.01" step="0.01" value={formData.quantity} onChange={(e) => setFormData(prev => ({ ...prev, quantity: parseFloat(e.target.value) || 0 }))} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Distribution Date *</label>
              <input type="date" value={formData.distribution_date} onChange={(e) => setFormData(prev => ({ ...prev, distribution_date: e.target.value }))} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Distributed By *</label>
              <input type="text" value={formData.distributed_by} onChange={(e) => setFormData(prev => ({ ...prev, distributed_by: e.target.value }))} className="input-field" required />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Destination Camp *</label>
              <select value={formData.camp_id} onChange={(e) => setFormData(prev => ({ ...prev, camp_id: e.target.value }))} className="input-field" required>
                <option value="">Select Camp</option>
                {camps.map(c => <option key={c.id} value={c.id}>{c.name} - {c.location}</option>)}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{editingAid ? 'Update' : 'Record'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: 0, name: '' })} onConfirm={handleDelete} title="Delete Aid Record" message={`Remove aid record "${deleteDialog.name}"?`} type="danger" />
    </div>
  );
};

export default AidPage;
