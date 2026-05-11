
import React, { useState, useEffect } from 'react';
import { getAdvocates, updateAdvocateVerification } from '../services/mockApi';
import { Advocate } from '../types';
import Button from '../components/Button';
import { CheckCircleIcon } from '../components/icons';

const AdminManageAdvocates: React.FC = () => {
  const [advocates, setAdvocates] = useState<Advocate[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'verified' | 'unverified'>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    getAdvocates().then(data => {
      setAdvocates(data);
      setLoading(false);
    });
  }, []);
  
  const handleVerificationToggle = async (advocateId: string, currentStatus: boolean) => {
    setUpdatingId(advocateId);
    try {
        await updateAdvocateVerification(advocateId, !currentStatus);
        setAdvocates(prevAdvocates => prevAdvocates.map(adv => 
            adv.id === advocateId ? { ...adv, verified: !currentStatus } : adv
        ));
    } catch (error) {
        console.error("Failed to update verification status", error);
        // Here you might want to show an error toast to the admin
    } finally {
        setUpdatingId(null);
    }
  };


  const filteredAdvocates = advocates.filter(advocate => {
      if (filter === 'verified') return advocate.verified;
      if (filter === 'unverified') return !advocate.verified;
      return true;
  });

  if (loading) {
    return <div className="text-center p-8">Loading advocates...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-900">Manage Advocates</h1>
      
      <div className="flex space-x-2 bg-slate-100 p-1 rounded-lg w-fit">
          <Button size="sm" variant={filter === 'all' ? 'primary' : 'secondary'} onClick={() => setFilter('all')}>All</Button>
          <Button size="sm" variant={filter === 'verified' ? 'primary' : 'secondary'} onClick={() => setFilter('verified')}>Verified</Button>
          <Button size="sm" variant={filter === 'unverified' ? 'primary' : 'secondary'} onClick={() => setFilter('unverified')}>Unverified</Button>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-500">
          <thead className="text-xs text-slate-700 uppercase bg-slate-50">
            <tr>
              <th scope="col" className="px-6 py-3">Name</th>
              <th scope="col" className="px-6 py-3">Email</th>
              <th scope="col" className="px-6 py-3">Specializations</th>
              <th scope="col" className="px-6 py-3">Status</th>
              <th scope="col" className="px-6 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredAdvocates.map(advocate => (
              <tr key={advocate.id} className="bg-white border-b hover:bg-slate-50">
                <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">{advocate.name}</td>
                <td className="px-6 py-4">{advocate.email}</td>
                <td className="px-6 py-4">{advocate.specializations.join(', ')}</td>
                <td className="px-6 py-4">
                  {advocate.verified ? (
                    <span className="flex items-center text-green-600">
                      <CheckCircleIcon className="w-5 h-5 mr-1" /> Verified
                    </span>
                  ) : (
                    <span className="text-amber-600">Pending</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <Button
                    size="sm"
                    variant={advocate.verified ? 'secondary' : 'primary'}
                    onClick={() => handleVerificationToggle(advocate.id, advocate.verified)}
                    disabled={updatingId === advocate.id}
                    isLoading={updatingId === advocate.id}
                  >
                    {advocate.verified ? 'Unverify' : 'Verify'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminManageAdvocates;
