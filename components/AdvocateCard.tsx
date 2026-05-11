
import React from 'react';
import { Link } from 'react-router-dom';
import { Advocate } from '../types';
import Rating from './Rating';
import Button from './Button';
import { CheckCircleIcon } from './icons';

interface AdvocateCardProps {
  advocate: Advocate;
}

const AdvocateCard: React.FC<AdvocateCardProps> = ({ advocate }) => {
  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col">
      <div className="p-6 flex-grow">
        <div className="flex items-start space-x-4">
          <img
            className="h-20 w-20 rounded-full object-cover ring-2 ring-slate-200"
            src={advocate.avatarUrl}
            alt={advocate.name}
          />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-800">{advocate.name}</h2>
              {advocate.verified && <CheckCircleIcon className="h-5 w-5 text-teal-500" title="Verified" />}
            </div>
            <p className="text-sm text-slate-500">{advocate.experience} years of experience</p>
            <div className="mt-2">
              <Rating rating={advocate.rating} reviewCount={advocate.reviewCount} />
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {advocate.specializations.slice(0, 3).map((spec, index) => (
            <span key={index} className="px-2.5 py-1 text-xs font-semibold text-teal-800 bg-teal-100 rounded-full">
              {spec}
            </span>
          ))}
        </div>
        <p className="mt-4 text-sm text-slate-600 line-clamp-3">
          {advocate.bio}
        </p>
      </div>
      <div className="bg-slate-50 p-4 flex items-center justify-between">
        <div>
          <p className="text-lg font-bold text-slate-800">₹{advocate.fee.toLocaleString('en-IN')}</p>
          <p className="text-xs text-slate-500">per consultation</p>
        </div>
        <Link to={`/advocates/${advocate.id}`}>
          <Button size="sm">View Profile</Button>
        </Link>
      </div>
    </div>
  );
};

export default AdvocateCard;
