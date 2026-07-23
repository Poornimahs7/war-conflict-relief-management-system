import { useState, useEffect } from 'react';
import { RiAddLine, RiEditLine, RiDeleteBinLine, RiBuildingLine, RiMailLine, RiPhoneLine } from 'react-icons/ri';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { ngoService } from '../services/entity.service';
import { NGO } from '../types';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const NGOsPage = () => {
  const [ngos, setNgos] = useState<NGO[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNGO, setEditingNGO] = useState<NGO | null>(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: 0, name: '' });

  const [formData, setFormData] = useState({
    ngo_name: '', contact_email: '', phone: '', focus_area: ''
  });

  const { isAdmin } = useAuth();

  useEffect(() => {
    fetchNGOs();
  }, [currentPage, searchQuery]);

  const fetchNGOs = async () => {
    try {
      setLoading(true);
      const params: any = { page: currentPage, limit: 10 };
      if (searchQuery) params.search = searchQuery;

      const response = await ngoService.getAll(params);
      if (response.success) {
        setNgos(response.data);
        setPagination(response.pagination);
      }
    } catch (error) {
      toast.error('Failed to load NGOs');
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
      if (editingNGO) {
        await ngoService.update(editingNGO.id, formData);
        toast.success('NGO updated');
      } else {
        await ngoService.create(formData);
        toast.success('NGO registered');
      }
      setIsModalOpen(false);
      setEditingNGO(null);
      resetForm();
      fetchNGOs();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async () => {
    try {
      await ngoService.delete(deleteDialog.id);
      toast.success('NGO removed');
      setDeleteDialog({ open: false, id: 0, name: '' });
      fetchNGOs();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const openEditModal = (ngo: NGO) => {
    setEditingNGO(ngo);
    setFormData({
      ngo_name: ngo.ngo_name, contact_email: ngo.contact_email,
      phone: ngo.phone, focus_area: ngo.focus_area
    });
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingNGO(null);
    resetForm();
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({ ngo_name: '', contact_email: '', phone: '', focus_area: '' });
  };

  const columns = [
    { key: 'ngo_name', label: 'NGO Name', render: (v: string) => (
      <div className="flex items-center gap-2">
        <RiBuildingLine className="w-4 h-4 text-navy-500" />
        <span className="font-medium text-navy-950">{v}</span>
      </div>
    )},
    { key: 'focus_area', label: 'Focus Area', render: (v: string) => (
      <span className="text-sm text-slate-600">{v}</span>
    )},
    { key: 'contact_email', label: 'Contact', render: (v: string, row: NGO) => (
      <div>
        <div className="flex items-center gap-1 text-sm text-slate-600">
          <RiMailLine className="w-3 h-3" />
          {v}
        </div>
        <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
          <RiPhoneLine className="w-3 h-3" />
          {row.phone}
        </div>
      </div>
    )},
  ];

  return (
    <div className="page-container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="section-title">NGOs</h1>
          <p className="section-subtitle">Partner organizations and humanitarian agencies</p>
        </div>
        {isAdmin && (
          <button onClick={openCreateModal} className="btn-primary inline-flex items-center gap-2">
            <RiAddLine className="w-4 h-4" />
            Add NGO
          </button>
        )}
      </div>

      <DataTable columns={columns} data={ngos} pagination={pagination} onPageChange={setCurrentPage} onSearch={handleSearch} searchPlaceholder="Search NGOs..." loading={loading} emptyMessage="No NGOs found" actions={isAdmin ? (row: NGO) => (
        <>
          <button onClick={() => openEditModal(row)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><RiEditLine className="w-4 h-4" /></button>
          <button onClick={() => setDeleteDialog({ open: true, id: row.id, name: row.ngo_name })} className="p-1.5 text-emergency-red hover:bg-red-50 rounded-lg transition-colors"><RiDeleteBinLine className="w-4 h-4" /></button>
        </>
      ) : undefined} />

      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingNGO(null); }} title={editingNGO ? 'Edit NGO' : 'Add New NGO'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">NGO Name *</label>
              <input type="text" value={formData.ngo_name} onChange={(e) => setFormData(prev => ({ ...prev, ngo_name: e.target.value }))} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Contact Email *</label>
              <input type="email" value={formData.contact_email} onChange={(e) => setFormData(prev => ({ ...prev, contact_email: e.target.value }))} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Phone *</label>
              <input type="tel" value={formData.phone} onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))} className="input-field" required />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Focus Area *</label>
              <input type="text" value={formData.focus_area} onChange={(e) => setFormData(prev => ({ ...prev, focus_area: e.target.value }))} className="input-field" placeholder="e.g., Emergency Medical Aid, Disaster Response" required />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{editingNGO ? 'Update' : 'Register'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: 0, name: '' })} onConfirm={handleDelete} title="Remove NGO" message={`Remove "${deleteDialog.name}" from the system?`} type="danger" />
    </div>
  );
};

export default NGOsPage;
