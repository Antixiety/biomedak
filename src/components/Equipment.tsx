import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Equipement } from '../types';
import { Edit2, Trash2, Plus, X } from 'lucide-react';

export default function Equipment() {
  const [equipements, setEquipements] = useState<Equipement[]>([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState<Partial<Equipement>>({
    nom: '',
    marque: '',
    modele: '',
    num_serie: '',
    service: 'Réanimation',
    statut: 'En service',
  });

  useEffect(() => {
    loadEquipements();
  }, []);

  const loadEquipements = async () => {
    try {
      const { data, error } = await supabase
        .from('equipements')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEquipements(data || []);
    } catch (error) {
      console.error('Error loading equipment:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (formData.id) {
        const { error } = await supabase
          .from('equipements')
          .update({
            nom: formData.nom,
            marque: formData.marque,
            modele: formData.modele,
            num_serie: formData.num_serie,
            service: formData.service,
            statut: formData.statut,
          })
          .eq('id', formData.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('equipements')
          .insert([{
            nom: formData.nom,
            marque: formData.marque,
            modele: formData.modele,
            num_serie: formData.num_serie,
            service: formData.service,
            statut: formData.statut,
            criticite: 'Moyenne',
          }]);

        if (error) throw error;
      }

      resetForm();
      loadEquipements();
    } catch (error) {
      console.error('Error saving equipment:', error);
      alert('Erreur lors de la sauvegarde');
    }
  };

  const handleEdit = (eq: Equipement) => {
    setFormData(eq);
    setEditMode(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ? Cela supprimera toutes les interventions liées.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('equipements')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadEquipements();
    } catch (error) {
      console.error('Error deleting equipment:', error);
      alert('Erreur lors de la suppression');
    }
  };

  const resetForm = () => {
    setFormData({
      nom: '',
      marque: '',
      modele: '',
      num_serie: '',
      service: 'Réanimation',
      statut: 'En service',
    });
    setEditMode(false);
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64"><div className="text-lg text-gray-500">Chargement...</div></div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Gestion du Parc</h1>

      <div className="bg-white rounded-xl shadow-md p-6 mb-8">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          {editMode ? <Edit2 size={20} /> : <Plus size={20} />}
          {editMode ? 'Modifier Équipement' : 'Nouvel Équipement'}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Nom"
              value={formData.nom}
              onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
            <input
              type="text"
              placeholder="Marque"
              value={formData.marque || ''}
              onChange={(e) => setFormData({ ...formData, marque: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <input
              type="text"
              placeholder="Modèle"
              value={formData.modele || ''}
              onChange={(e) => setFormData({ ...formData, modele: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="N° Série"
              value={formData.num_serie || ''}
              onChange={(e) => setFormData({ ...formData, num_serie: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <select
              value={formData.service}
              onChange={(e) => setFormData({ ...formData, service: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="Réanimation">Réanimation</option>
              <option value="Bloc">Bloc Opératoire</option>
              <option value="Urgences">Urgences</option>
            </select>
            <select
              value={formData.statut}
              onChange={(e) => setFormData({ ...formData, statut: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="En service">En service</option>
              <option value="En panne">En panne</option>
              <option value="En maintenance">En maintenance</option>
            </select>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              {editMode ? 'Mettre à jour' : 'Ajouter'}
            </button>
            {editMode && (
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-2 bg-gray-500 text-white rounded-lg font-medium hover:bg-gray-600 transition-colors flex items-center gap-2"
              >
                <X size={18} />
                Annuler
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Nom</th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Marque</th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Service</th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Statut</th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {equipements.map((eq) => (
                <tr key={eq.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-6 text-gray-800 font-medium">{eq.nom}</td>
                  <td className="py-4 px-6 text-gray-600">
                    {eq.marque} {eq.modele && `- ${eq.modele}`}
                  </td>
                  <td className="py-4 px-6 text-gray-600">{eq.service}</td>
                  <td className="py-4 px-6">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                        eq.statut === 'En panne'
                          ? 'bg-red-100 text-red-800'
                          : eq.statut === 'En maintenance'
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {eq.statut}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(eq)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Éditer"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(eq.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
