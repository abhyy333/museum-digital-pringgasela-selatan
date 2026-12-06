import React from 'react';
import { BookOpen, AlertTriangle, ShieldCheck } from 'lucide-react';
import type { EntitySourceLink } from '../../types/schema';
import { GEO_SCOPE_LABELS, VERIFICATION_LABELS } from '../../utils/sourceHelpers';
import { Badge } from '../common/Badge';

interface AdminSourceStatusBadgeProps {
  links?: EntitySourceLink[];
}

export const AdminSourceStatusBadge: React.FC<AdminSourceStatusBadgeProps> = ({ links = [] }) => {
  if (links.length === 0) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
        <AlertTriangle className="w-3 h-3 shrink-0" />
        0 sumber
      </span>
    );
  }

  const scopes = Array.from(new Set(links.map((l) => GEO_SCOPE_LABELS[l.geographicScope]?.code || '?'))).join('+');
  const pendingLink = links.find((l) => l.verificationStatus !== 'verified');

  return (
    <div className="flex flex-col gap-1">
      <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-charcoal">
        <BookOpen className="w-3.5 h-3.5 text-terracotta shrink-0" />
        <span>
          {links.length} sumber [{scopes}]
        </span>
      </div>
      {pendingLink ? (
        <Badge variant="warning" size="sm">
          {VERIFICATION_LABELS[pendingLink.verificationStatus]?.id || pendingLink.verificationStatus}
        </Badge>
      ) : (
        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800">
          <ShieldCheck className="w-3 h-3 shrink-0" />
          Terverifikasi
        </span>
      )}
    </div>
  );
};
