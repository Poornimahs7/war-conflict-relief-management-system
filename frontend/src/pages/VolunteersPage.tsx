import { useState, useEffect } from 'react';
import { RiAddLine, RiEditLine, RiDeleteBinLine, RiTeamLine } from 'react-icons/ri';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { volunteerService, campService } from '../services/entity.service';
import { Volunteer, ReliefCamp } from '../types';
import { getAvailabilityColor } from '../utils';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const VolunteersPage = () => {
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [camps, setCamps] = useState<ReliefCamp[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({ availability_status: '', assigned_camp: '' });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVolunteer, setEditingVolunteer] = useState<Volunteer | null>(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: 0, name: '' });

  const [formData, setFormData] = useState({
    full_name: '', skills: '', availability_status: 'Available', assigned_camp: ''
  });

  const { isAdmin, isNGO } = useAuth();
  const canEdit = isAdmin || isNGO;

  useEffect(() => {
    fetchVolunteers();
    fetchCamps();
  }, [currentPage, searchQuery, filters]);

  const fetchVolunteers = async () => {
    try {
      setLoading(true);
      const params: any = { page: currentPage, limit: 10 };
      if (searchQuery) params.search = searchQuery;
      if (filters.availability_status) params.availability_status = filters.availability_status;
      if (filters.assigned_camp) params.assigned_camp = filters.assigned_camp;

      const response = await volunteerService.getAll(params);
      if (response.success) {
        setVolunteers(response.data);
        setPagination(response.pagination);
      }
    } catch (error) {
      toast.error('Failed to load volunteers');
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
      const data = { ...formData, assigned_camp: formData.assigned_camp ? parseInt(formData.assigned_camp) : null };
      if (editingVolunteer) {
        await volunteerService.update(editingVolunteer.id, data);
        toast.success('Volunteer updated');
      } else {
        await volunteerService.create(data);
        toast.success('Volunteer registered');
      }
      setIsModalOpen(false);
      setEditingVolunteer(null);
      resetForm();
      fetchVolunteers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async () => {
    try {
      await volunteerService.delete(deleteDialog.id);
      toast.success('Volunteer removed');
      setDeleteDialog({ open: false, id: 0, name: '' });
      fetchVolunteers();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const openEditModal = (volunteer: Volunteer) => {
    setEditingVolunteer(volunteer);
    setFormData({
      full_name: volunteer.full_name, skills: volunteer.skills,
      availability_status: volunteer.availability_status, assigned_camp: volunteer.assigned_camp ? String(volunteer.assigned_camp) : ''
    });
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingVolunteer(null);
    resetForm();
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({ full_name: '', skills: '', availability_status: 'Available', assigned_camp: '' });
  };

  const columns = [
    { key: 'full_name', label: 'Name', render: (v: string) => (
      <div className="flex items-center gap-2">
        <RiTeamLine className="w-4 h-4 text-navy-500" />
        <span className="font-medium text-navy-950">{v}</span>
      </div>
    )},
    { key: 'skills', label: 'Skills', render: (v: string) => (
      <span className="text-sm text-slate-600">{v}</span>
    )},
    { key: 'availability_status', label: 'Availability', render: (v: string) => (
      <span className={`badge ${getAvailabilityColor(v)}`}>{v}</span>
    )},
    { key: 'camp_name', label: 'Assigned Camp', render: (v: string, row: Volunteer) => (
      <span className="text-sm">{v || 'Unassigned'}</span>
    )},
  ];

  return (
    <div className="page-container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="section-title">Volunteers</h1>
          <p className="section-subtitle">Manage volunteer workforce and assignments</p>
        </div>
        {canEdit && (
          <button onClick={openCreateModal} className="btn-primary inline-flex items-center gap-2">
            <RiAddLine className="w-4 h-4" />
            Add Volunteer
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <select value={filters.availability_status} onChange={(e) => { setFilters(prev => ({ ...prev, availability_status: e.target.value })); setCurrentPage(1); }} className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500">
          <option value="">All Status</option>
          <option value="Available">Available</option>
          <option value="Busy">Busy</option>
          <option value="On Leave">On Leave</option>
          <option value="Unavailable">Unavailable</option>
        </select>
        <select value={filters.assigned_camp} onChange={(e) => { setFilters(prev => ({ ...prev, assigned_camp: e.target.value })); setCurrentPage(1); }} className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500">
          <option value="">All Camps</option>
          {camps.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <DataTable columns={columns} data={volunteers} pagination={pagination} onPageChange={setCurrentPage} onSearch={handleSearch} searchPlaceholder="Search volunteers..." loading={loading} emptyMessage="No volunteers found" actions={canEdit ? (row: Volunteer) => (
        <>
          <button onClick={() => openEditModal(row)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><RiEditLine className="w-4 h-4" /></button>
          {isAdmin && <button onClick={() => setDeleteDialog({ open: true, id: row.id, name: row.full_name })} className="p-1.5 text-emergency-red hover:bg-red-50 rounded-lg transition-colors"><RiDeleteBinLine className="w-4 h-4" /></button>}
        </>
      ) : undefined} />

      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingVolunteer(null); }} title={editingVolunteer ? 'Edit Volunteer' : 'Add New Volunteer'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
              <input type="text" value={formData.full_name} onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Availability Status *</label>
              <select value={formData.availability_status} onChange={(e) => setFormData(prev => ({ ...prev, availability_status: e.target.value }))} className="input-field" required>
                <option value="Available">Available</option>
                <option value="Busy">Busy</option>
                <option value="On Leave">On Leave</option>
                <option value="Unavailable">Unavailable</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Skills *</label>
              <input type="text" value={formData.skills} onChange={(e) => setFormData(prev => ({ ...prev, skills: e.target.value }))} className="input-field" placeholder="e.g., Medical, First Aid, Logistics" required />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Assigned Camp</label>
              <select value={formData.assigned_camp} onChange={(e) => setFormData(prev => ({ ...prev, assigned_camp: e.target.value }))} className="input-field">
                <option value="">Unassigned</option>
                {camps.map(c => <option key={c.id} value={c.id}>{c.name} - {c.location}</option>)}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{editingVolunteer ? 'Update' : 'Register'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: 0, name: '' })} onConfirm={handleDelete} title="Remove Volunteer" message={`Remove "${deleteDialog.name}" from the system?`} type="danger" />
    </div>
  );
};

export default VolunteersPage;
