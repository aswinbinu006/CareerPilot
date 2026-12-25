import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, BellOff, BookmarkX, SearchX, ArrowRight, RefreshCw } from 'lucide-react';
import Button from './Button';

export default function EmptyState({
  variant = 'assessments',
  title,
  description,
  actionText,
  actionLink,
  onAction,
  icon: CustomIcon,
}) {
  const presets = {
    assessments: {
      icon: Compass,
      defaultTitle: 'No saved reports yet',
      defaultDesc:
        'Complete the 8-step assessment to see career directions matched to your answers.',
      defaultActionText: 'Start assessment',
      defaultActionLink: '/assessment',
    },
    notifications: {
      icon: BellOff,
      defaultTitle: 'No notifications',
      defaultDesc: 'Check official portals for current admission deadlines.',
      defaultActionText: 'Browse streams',
      defaultActionLink: '/#streams',
    },
    colleges: {
      icon: BookmarkX,
      defaultTitle: 'No institutions saved',
      defaultDesc: 'Explore streams and verify course details with each institution.',
      defaultActionText: 'Browse streams',
      defaultActionLink: '/#streams',
    },
    search: {
      icon: SearchX,
      defaultTitle: 'No matching results',
      defaultDesc: 'Try broader terms such as "B.Tech", "NEET", or "CUET".',
      defaultActionText: 'Clear search',
      defaultActionLink: null,
    },
  };

  const current = presets[variant] || presets.assessments;
  const Icon = CustomIcon || current.icon;
  const displayTitle = title || current.defaultTitle;
  const displayDesc = description || current.defaultDesc;
  const displayActionText = actionText || current.defaultActionText;
  const displayActionLink = actionLink !== undefined ? actionLink : current.defaultActionLink;

  return (
    <div className="w-full py-14 px-6 rounded-xl border border-dashed border-borderStrong bg-surface flex flex-col items-center justify-center text-center">
      <div className="w-11 h-11 rounded-lg bg-secondary text-textSecondary flex items-center justify-center mb-4">
        <Icon className="w-5 h-5 stroke-[1.75]" />
      </div>

      <h3 className="text-xl font-semibold text-textPrimary mb-2">
        {displayTitle}
      </h3>

      <p className="text-sm text-textSecondary max-w-md mb-6 leading-relaxed">
        {displayDesc}
      </p>

      {displayActionLink ? (
        <Link to={displayActionLink}>
          <Button variant="primary" size="md" icon={ArrowRight} iconPosition="right">
            {displayActionText}
          </Button>
        </Link>
      ) : onAction ? (
        <Button variant="secondary" size="md" icon={RefreshCw} onClick={onAction}>
          {displayActionText}
        </Button>
      ) : null}
    </div>
  );
}
