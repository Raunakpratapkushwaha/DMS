import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export default function Breadcrumbs({ customCrumbs }) {
  const location = useLocation();

  const getCrumbs = () => {
    if (customCrumbs) return customCrumbs;

    const pathnames = location.pathname.split('/').filter((x) => x);
    const crumbs = [{ label: 'Dashboard', path: '/' }];

    let currentPath = '';
    pathnames.forEach((segment, idx) => {
      currentPath += `/${segment}`;
      const isLast = idx === pathnames.length - 1;
      let label = segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');

      // Human-friendly route titles
      if (segment === 'cases') label = 'Cases';
      else if (segment === 'documents') label = 'Documents';
      else if (segment === 'review-queue') label = 'Review Queue';
      else if (segment === 'search') label = 'Search';
      else if (segment === 'audit') label = 'Audit Timeline';
      else if (segment === 'integrity') label = 'Integrity Verification';
      else if (segment === 'failures') label = 'Processing Failures';
      else if (segment === 'admin') label = 'Administration';

      crumbs.push({
        label,
        path: isLast ? null : currentPath,
      });
    });

    return crumbs;
  };

  const crumbs = getCrumbs();

  return (
    <nav aria-label="Breadcrumb" className="breadcrumbs-bar">
      {crumbs.map((crumb, index) => {
        const isLast = index === crumbs.length - 1;
        return (
          <React.Fragment key={index}>
            {index > 0 && <ChevronRight size={12} className="breadcrumb-separator" aria-hidden="true" />}
            {isLast || !crumb.path ? (
              <span className="breadcrumb-item current" aria-current="page">
                {index === 0 && <Home size={12} style={{ marginRight: '3px' }} />}
                {crumb.label}
              </span>
            ) : (
              <Link to={crumb.path} className="breadcrumb-item">
                {index === 0 && <Home size={12} style={{ marginRight: '3px' }} />}
                {crumb.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
