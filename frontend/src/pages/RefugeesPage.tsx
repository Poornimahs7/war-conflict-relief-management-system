import { useState, useEffect } from 'react';
import { RiAddLine, RiEditLine, RiDeleteBinLine } from 'react-icons/ri';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { refugeeService, campService } from '../services/entity.service';
import { Refugee, ReliefCamp } from '../types';
import { formatDate, getHealthColor } from '../utils';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const RefugeesPage = () => {
  const [refugees, setRefugees] = useState<Refugee[]>([]);
  const [camps, setCamps] = useState<ReliefCamp[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({ health_status: '', camp_id: '', gender: '' });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRefugee, setEditingRefugee] = useState<Refugee | null>(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: 0, name: '' });

  const [formData, setFormData] = useState({
    full_name: '', age: 0, gender: 'Male', origin_region: '', health_status: 'Good', camp_id: ''
  });

  const { isAdmin, isNGO, isVolunteer } = useAuth();
  const canEdit = isAdmin || isNGO || isVolunteer;
  const canDelete = isAdmin || isNGO;

  useEffect(() => {
    fetchRefugees();
    fetchCamps();
  }, [currentPage, searchQuery, filters]);

  const fetchRefugees = async () => {
    try {
      setLoading(true);
      const params: any = { page: currentPage, limit: 10 };
      if (searchQuery) params.search = searchQuery;
      if (filters.health_status) params.health_status = filters.health_status;
      if (filters.camp_id) params.camp_id = filters.camp_id;
      if (filters.gender) params.gender = filters.gender;

      const response = await refugeeService.getAll(params);
      if (response.success) {
        setRefugees(response.data);
        setPagination(response.pagination);
      }
    } catch (error) {
      toast.error('Failed to load refugees');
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
      const data = { ...formData, age: parseInt(formData.age as any), camp_id: parseInt(formData.camp_id as any) };
      if (editingRefugee) {
        await refugeeService.update(editingRefugee.id, data);
        toast.success('Refugee updated successfully');
      } else {
        await refugeeService.create(data);
        toast.success('Refugee registered successfully');
      }
      setIsModalOpen(false);
      setEditingRefugee(null);
      resetForm();
      fetchRefugees();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async () => {
    try {
      await refugeeService.delete(deleteDialog.id);
      toast.success('Refugee deleted successfully');
      setDeleteDialog({ open: false, id: 0, name: '' });
      fetchRefugees();
    } catch (error) {
      toast.error('Failed to delete refugee');
    }
  };

  const openEditModal = (refugee: Refugee) => {
    setEditingRefugee(refugee);
    setFormData({
      full_name: refugee.full_name, age: refugee.age, gender: refugee.gender,
      origin_region: refugee.origin_region, health_status: refugee.health_status, camp_id: String(refugee.camp_id)
    });
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingRefugee(null);
    resetForm();
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({ full_name: '', age: 0, gender: 'Male', origin_region: '', health_status: 'Good', camp_id: '' });
  };

  const columns = [
    { key: 'full_name', label: 'Name', render: (v: string, row: Refugee) => (
      <div>
        <p className="font-medium text-navy-950">{v}</p>
        <p className="text-xs text-slate-500">{row.gender}, {row.age} years</p>
      </div>
    )},
    { key: 'origin_region', label: 'Origin', render: (v: string) => <span className="text-sm">{v}</span> },
    { key: 'health_status', label: 'Health', render: (v: string) => (
      <span className={`badge ${getHealthColor(v)}`}>{v}</span>
    )},
    { key: 'camp_name', label: 'Camp', render: (v: string, row: Refugee) => (
      <div>
        <p className="text-sm">{v || 'N/A'}</p>
        <p className="text-xs text-slate-500">{row.camp_location}</p>
      </div>
    )},
    { key: 'created_at', label: 'Registered', render: (v: string) => formatDate(v) },
  ];

  return (
    <div className="page-container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="section-title">Refugees</h1>
          <p className="section-subtitle">Manage refugee registrations and health records</p>
        </div>
        {canEdit && (
          <button onClick={openCreateModal} className="btn-primary inline-flex items-center gap-2">
            <RiAddLine className="w-4 h-4" />
            Register Refugee
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <select value={filters.health_status} onChange={(e) => { setFilters(prev => ({ ...prev, health_status: e.target.value })); setCurrentPage(1); }} className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500">
          <option value="">All Health Status</option>
          <option value="Good">Good</option>
          <option value="Fair">Fair</option>
          <option value="Poor">Poor</option>
          <option value="Critical">Critical</option>
        </select>
        <select value={filters.gender} onChange={(e) => { setFilters(prev => ({ ...prev, gender: e.target.value })); setCurrentPage(1); }} className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500">
          <option value="">All Genders</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
        <select value={filters.camp_id} onChange={(e) => { setFilters(prev => ({ ...prev, camp_id: e.target.value })); setCurrentPage(1); }} className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500">
          <option value="">All Camps</option>
          {camps.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <DataTable columns={columns} data={refugees} pagination={pagination} onPageChange={setCurrentPage} onSearch={handleSearch} searchPlaceholder="Search refugees..." loading={loading} emptyMessage="No refugees found" actions={canEdit ? (row: Refugee) => (
        <>
          <button onClick={() => openEditModal(row)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><RiEditLine className="w-4 h-4" /></button>
          {canDelete && <button onClick={() => setDeleteDialog({ open: true, id: row.id, name: row.full_name })} className="p-1.5 text-emergency-red hover:bg-red-50 rounded-lg transition-colors"><RiDeleteBinLine className="w-4 h-4" /></button>}
        </>
      ) : undefined} />

      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingRefugee(null); }} title={editingRefugee ? 'Edit Refugee' : 'Register New Refugee'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
              <input type="text" value={formData.full_name} onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Age *</label>
              <input type="number" min="0" max="150" value={formData.age} onChange={(e) => setFormData(prev => ({ ...prev, age: parseInt(e.target.value) || 0 }))} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Gender *</label>
              <select value={formData.gender} onChange={(e) => setFormData(prev => ({ ...prev, gender: e.target.value }))} className="input-field" required>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Origin Region *</label>
              <input type="text" value={formData.origin_region} onChange={(e) => setFormData(prev => ({ ...prev, origin_region: e.target.value }))} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Health Status *</label>
              <select value={formData.health_status} onChange={(e) => setFormData(prev => ({ ...prev, health_status: e.target.value }))} className="input-field" required>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
                <option value="Poor">Poor</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Assigned Camp *</label>
              <select value={formData.camp_id} onChange={(e) => setFormData(prev => ({ ...prev, camp_id: e.target.value }))} className="input-field" required>
                <option value="">Select Camp</option>
                {camps.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{editingRefugee ? 'Update' : 'Register'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: 0, name: '' })} onConfirm={handleDelete} title="Delete Refugee" message={`Remove "${deleteDialog.name}" from the system?`} type="danger" />
    </div>
  );
};

export default RefugeesPage;
