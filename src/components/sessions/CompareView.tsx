import type { DevSession, TempUnit } from '../../types';
import StarRating from '../common/StarRating';
import { formatDate, formatTemp } from '../../lib/utils';

interface Props {
  sessions: DevSession[];
  tempUnit: TempUnit;
  onClose: () => void;
}

const fields: { label: string; key: keyof DevSession; mono?: boolean; isTempField?: boolean }[] = [
  { label: 'Date', key: 'date', mono: true },
  { label: 'Film Stock', key: 'film_stock_name' },
  { label: 'Developer', key: 'developer_name' },
  { label: 'Camera', key: 'camera_name' },
  { label: 'Roll Number', key: 'roll_number', mono: true },
  { label: 'Dilution', key: 'dilution', mono: true },
  { label: 'Target Time', key: 'target_time', mono: true },
  { label: 'Target Temp', key: 'target_temp', mono: true, isTempField: true },
  { label: 'Target ISO', key: 'target_iso', mono: true },
  { label: 'Push/Pull', key: 'push_pull', mono: true },
  { label: 'Agitation', key: 'agitation' },
  { label: 'Actual Time', key: 'actual_time', mono: true },
  { label: 'Actual Temp', key: 'actual_temp', mono: true, isTempField: true },
  { label: 'Contrast', key: 'contrast' },
  { label: 'Grain', key: 'grain' },
  { label: 'Shadow Detail', key: 'shadow_detail' },
  { label: 'Highlights', key: 'highlight_detail' },
  { label: 'Sharpness', key: 'sharpness' },
  { label: 'Overall Notes', key: 'overall_notes' },
  { label: 'Next Time', key: 'next_time' },
];

export default function CompareView({ sessions, tempUnit, onClose }: Props) {
  const values = (field: typeof fields[0]) =>
    sessions.map(s => {
      const v = s[field.key];
      if (field.isTempField && typeof v === 'number') return formatTemp(v, tempUnit);
      return v != null ? String(v) : '';
    });

  const hasDiff = (vals: string[]) => vals.some(v => v !== vals[0]);

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-lg font-semibold text-text">Compare Sessions</h1>
        <button onClick={onClose} className="px-3 py-1.5 text-sm rounded border border-border text-text-secondary hover:bg-surface-hover">Close</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-2 pr-4 text-xs text-text-muted font-medium w-32">Field</th>
              {sessions.map(s => (
                <th key={s.id} className="text-left py-2 px-3 text-xs text-text-muted font-medium">
                  <div>{formatDate(s.date)}</div>
                  <StarRating value={s.rating} size="sm" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {fields.map(field => {
              const vals = values(field);
              const diff = hasDiff(vals);
              return (
                <tr key={field.key} className={`border-b border-border-subtle ${diff ? 'bg-accent/5' : ''}`}>
                  <td className="py-1.5 pr-4 text-xs text-text-muted">{field.label}</td>
                  {vals.map((v, i) => (
                    <td key={i} className={`py-1.5 px-3 ${field.mono ? 'mono' : ''} ${diff && v ? 'text-accent font-medium' : 'text-text'}`}>
                      {v || <span className="text-text-muted">—</span>}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
