import React, { useState, useEffect, useMemo } from 'react';
import { getAdvocates } from '../services/mockApi';
import { Advocate, CaseSpecialization } from '../types';
import { ALL_SPECIALIZATIONS } from '../constants';
import AdvocateCard from '../components/AdvocateCard';

const AdvocateSearchPage: React.FC = () => {
  const [advocates, setAdvocates] = useState<Advocate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [specializationFilter, setSpecializationFilter] = useState<CaseSpecialization | 'all'>('all');
  const [experienceFilter, setExperienceFilter] = useState<number>(0);
  const [sortOrder, setSortOrder] = useState<'rating' | 'experience' | 'fee'>('rating');

  useEffect(() => {
    getAdvocates().then(data => {
      setAdvocates(data);
      setLoading(false);
    });
  }, []);

  const filteredAndSortedAdvocates = useMemo(() => {
    return advocates
      .filter(advocate => {
        const matchesSearch = advocate.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesSpecialization = specializationFilter === 'all' || advocate.specializations.includes(specializationFilter);
        const matchesExperience = advocate.experience >= experienceFilter;
        return matchesSearch && matchesSpecialization && matchesExperience;
      })
      .sort((a, b) => {
        if (sortOrder === 'rating') return b.rating - a.rating;
        if (sortOrder === 'experience') return b.experience - a.experience;
        if (sortOrder === 'fee') return a.fee - b.fee;
        return 0;
      });
  }, [advocates, searchTerm, specializationFilter, experienceFilter, sortOrder]);

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h1 className="text-3xl font-bold mb-4">Find Your Advocate</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Search by name..."
            className="w-full p-2 border border-slate-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select
            className="w-full p-2 border border-slate-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
            value={specializationFilter}
            onChange={(e) => setSpecializationFilter(e.target.value as CaseSpecialization | 'all')}
          >
            <option value="all">All Specializations</option>
            {ALL_SPECIALIZATIONS.map(spec => <option key={spec} value={spec}>{spec}</option>)}
          </select>
          <div>
            <label htmlFor="experience" className="block text-sm font-medium text-slate-700">Min Experience: {experienceFilter}+ years</label>
            <input
              id="experience"
              type="range"
              min="0"
              max="25"
              step="1"
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
              value={experienceFilter}
              onChange={(e) => setExperienceFilter(Number(e.target.value))}
            />
          </div>
          <select
            className="w-full p-2 border border-slate-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'rating' | 'experience' | 'fee')}
          >
            <option value="rating">Sort by Rating</option>
            <option value="experience">Sort by Experience</option>
            <option value="fee">Sort by Fee (Low to High)</option>
          </select>
        </div>
      </div>
      {loading ? (
        <div className="text-center p-8 font-semibold">Loading advocates...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
          {filteredAndSortedAdvocates.length > 0 ? (
            filteredAndSortedAdvocates.map(advocate => (
              <AdvocateCard key={advocate.id} advocate={advocate} />
            ))
          ) : (
            <div className="col-span-full text-center bg-white p-8 rounded-lg shadow">
              <p className="text-slate-600">No advocates match your criteria. Try adjusting your filters.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdvocateSearchPage;