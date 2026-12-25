import React from 'react';

export default function SectionHeader({
  tag,
  title,
  description,
  align = 'left',
  className = '',
}) {
  const alignment = {
    left: 'text-left items-start',
    center: 'text-center items-center mx-auto',
    right: 'text-right items-end ml-auto',
  };

  return (
    <div className={`flex flex-col max-w-2xl mb-10 ${alignment[align]} ${className}`}>
      {tag && (
        <span className="text-[13px] font-semibold text-accent mb-2.5 block tracking-[-0.01em]">
          {tag}
        </span>
      )}
      <h2 className="text-3xl sm:text-[36px] font-semibold tracking-[-0.03em] text-textPrimary leading-[1.15] mb-3.5">
        {title}
      </h2>
      {description && (
        <p className="text-textSecondary text-[15px] sm:text-base leading-[1.6] font-normal max-w-[60ch]">
          {description}
        </p>
      )}
    </div>
  );
}
