import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Equipement } from '../types';
import { AlertCircle, Package, Wrench } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    total: 0,
    enPanne: 0,
    otsOuverts: 0,
  });
  const [pannes, setPannes] = useState<Equipement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [equipTotal, equipPanne, otsResult, pannesResult] = await Promise.all([
        supabase.from('equipements').select('*', { count: 'exact', head: true }),
        supabase.from('equipements').select('*', { count: 'exact', head: true }).eq('statut', 'En panne'),
        supabase.from('interventions').select('*', { count: 'exact', head: true }).neq('statut_ot', 'Clôturé'),
        supabase.from('equipements').select('*').eq('statut', 'En panne').order('created_at', { ascending: false }).limit(5),
      ]);

      setStats({
        total: equipTotal.count || 0,
        enPanne: equipPanne.count || 0,
        otsOuverts: otsResult.count || 0,
      });

      setPannes(pannesResult.data || []);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64"><div className="text-lg text-gray-500">Chargement...</div></div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Tableau de Bord</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-md p-6 border-b-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Équipements</p>
              <p className="text-4xl font-bold text-gray-800">{stats.total}</p>
            </div>
            <div className="bg-blue-100 p-4 rounded-lg">
              <Package size={32} className="text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border-b-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Appareils en Panne</p>
              <p className="text-4xl font-bold text-red-600">{stats.enPanne}</p>
            </div>
            <div className="bg-red-100 p-4 rounded-lg">
              <AlertCircle size={32} className="text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border-b-4 border-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">OT en Cours</p>
              <p className="text-4xl font-bold text-orange-600">{stats.otsOuverts}</p>
            </div>
            <div className="bg-orange-100 p-4 rounded-lg">
              <Wrench size={32} className="text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <AlertCircle className="text-red-500" size={24} />
          Derniers équipements signalés en panne
        </h2>

        {pannes.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Aucun équipement en panne</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Nom</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Service</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Statut</th>
                </tr>
              </thead>
              <tbody>
                {pannes.map((eq) => (
                  <tr key={eq.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4 text-gray-800">{eq.nom}</td>
                    <td className="py-3 px-4 text-gray-600">{eq.service}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                        En panne
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
