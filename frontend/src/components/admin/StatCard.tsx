import { Link } from 'react-router-dom';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: string;
  linkTo?: string;
  linkLabel?: string;
  colorClass?: string;
}

export default function StatCard({
  title,
  value,
  icon,
  linkTo,
  linkLabel,
  colorClass = 'bg-primary-50 text-primary-700',
}: StatCardProps) {
  return (
    <div className="card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
          {linkTo && (
            <Link to={linkTo} className="text-sm text-primary-600 hover:text-primary-700 font-medium mt-2 inline-block">
              {linkLabel || 'View all'} →
            </Link>
          )}
        </div>
        <div className={`p-3 rounded-lg ${colorClass}`}>
          <span className="text-2xl">{icon}</span>
        </div>
      </div>
    </div>
  );
}
