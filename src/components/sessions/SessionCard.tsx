import type { DevSession } from '../../types';
import StarRating from '../common/StarRating';
import Badge from '../common/Badge';
import { formatDate } from '../../lib/utils';

interface Props {
  session: DevSession;
  selected: boolean;
  onClick: () => void;
}

export default function SessionCard({ session, selected, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-4 py-3 border-b border-border-subtle transition-colors ${
        selected ? 'bg-surface-active border-l-2 border-l-accent' : 'hover:bg-surface-hover border-l-2 border-l-transparent'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="text-xs text-text-muted">{formatDate(session.date)}</div>
          <div className="text-sm text-text font-medium truncate">
            {session.film_stock_name || 'Unknown film'}
            {session.developer_name && <span className="text-text-secondary font-normal"> + {session.developer_name}</span>}
          </div>
          {(session.roll_number || session.roll_title) && (
            <div className="text-xs text-text-muted truncate">
              {session.roll_number && <span className="mono">{session.roll_number}</span>}
              {session.roll_number && session.roll_title && ' · '}
              {session.roll_title}
            </div>
          )}
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          {session.rating != null && <StarRating value={session.rating} size="sm" />}
          {session.push_pull && session.push_pull !== 'N' && <Badge variant="accent">{session.push_pull}</Badge>}
          {!session.rating && <Badge variant="warning">unrated</Badge>}
        </div>
      </div>
    </button>
  );
}
