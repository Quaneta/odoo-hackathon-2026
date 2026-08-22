import React, { useState } from 'react';

export default function ActivityTimeEditor({
  item,
  onSave,
  onCancel,
  saving,
}) {
  const [startTime, setStartTime] = useState(
    item.start_time ? item.start_time.slice(0, 5) : '09:00'
  );
  const [durationMinutes, setDurationMinutes] = useState(item.duration_minutes || 60);
  const [cost, setCost] = useState(item.cost !== undefined ? item.cost : 0.0);
  const [notes, setNotes] = useState(item.notes || '');
  const [customName, setCustomName] = useState(item.custom_name || '');
  const [error, setError] = useState('');

  const calculateEndTime = (start, duration) => {
    if (!start) return '—';
    try {
      const [hours, minutes] = start.split(':').map(Number);
      const totalMinutes = hours * 60 + minutes + parseInt(duration || 0, 10);
      const endHours = Math.floor(totalMinutes / 60) % 24;
      const endMins = totalMinutes % 60;
      return `${String(endHours).padStart(2, '0')}:${String(endMins).padStart(2, '0')}`;
    } catch {
      return '—';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const dur = parseInt(durationMinutes, 10);
    const parsedCost = parseFloat(cost);

    if (dur <= 0 || isNaN(dur)) {
      setError('Duration must be at least 1 minute.');
      return;
    }
    if (parsedCost < 0 || isNaN(parsedCost)) {
      setError('Cost must be a positive number or zero.');
      return;
    }

    const payload = {
      start_time: startTime ? `${startTime}:00` : null,
      duration_minutes: dur,
      cost: parsedCost,
      notes: notes.trim(),
    };

    if (item.custom_name !== undefined && customName.trim()) {
      payload.custom_name = customName.trim();
    }

    onSave(item.id, payload);
  };

  const endTime = calculateEndTime(startTime, durationMinutes);

  return (
    <form onSubmit={handleSubmit} style={styles.editorContainer}>
      <div style={styles.header}>
        <span style={styles.title}>✏️ Edit Activity Details</span>
        <span style={styles.calculatedEnd}>
          Time Slot: <strong>{startTime}</strong> → <strong>{endTime}</strong> ({durationMinutes} mins)
        </span>
      </div>

      {error && <div style={styles.errorBox}>{error}</div>}

      <div style={styles.fieldsGrid}>
        {item.custom_name !== undefined && !item.activity && (
          <div style={{ ...styles.field, gridColumn: '1 / -1' }}>
            <label style={styles.label}>Activity Name</label>
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              style={styles.input}
              placeholder="e.g. Sunset Boat Cruise"
              required
            />
          </div>
        )}

        <div style={styles.field}>
          <label style={styles.label}>Start Time</label>
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            style={styles.input}
            required
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Duration (Minutes)</label>
          <input
            type="number"
            min="5"
            max="1440"
            step="5"
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(e.target.value)}
            style={styles.input}
            required
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Estimated Cost ($ / ₹)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
            style={styles.input}
            required
          />
        </div>

        <div style={{ ...styles.field, gridColumn: '1 / -1' }}>
          <label style={styles.label}>Notes / Location</label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            style={styles.input}
            placeholder="Booking info, meeting point, or tips"
          />
        </div>
      </div>

      <div style={styles.actions}>
        <button
          type="button"
          onClick={onCancel}
          style={styles.cancelBtn}
          disabled={saving}
        >
          Cancel
        </button>
        <button
          type="submit"
          style={styles.saveBtn}
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}

const styles = {
  editorContainer: {
    backgroundColor: '#F0FDF4',
    border: '1px solid #86EFAC',
    borderRadius: '12px',
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '0.5rem',
  },
  title: {
    fontSize: '0.95rem',
    fontWeight: 800,
    color: '#166534',
  },
  calculatedEnd: {
    fontSize: '0.82rem',
    color: '#15803D',
    backgroundColor: '#DCFCE7',
    padding: '0.2rem 0.6rem',
    borderRadius: '6px',
  },
  errorBox: {
    backgroundColor: '#FEE2E2',
    color: '#DC2626',
    padding: '0.5rem 0.75rem',
    borderRadius: '6px',
    fontSize: '0.82rem',
  },
  fieldsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: '0.85rem',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.3rem',
  },
  label: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: '#374151',
    textTransform: 'uppercase',
  },
  input: {
    padding: '0.55rem 0.75rem',
    borderRadius: '6px',
    border: '1px solid #D1D5DB',
    fontSize: '0.9rem',
    backgroundColor: '#FFFFFF',
    outline: 'none',
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.65rem',
    marginTop: '0.25rem',
  },
  cancelBtn: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #D1D5DB',
    color: '#4B5563',
    borderRadius: '6px',
    padding: '0.45rem 1rem',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  saveBtn: {
    backgroundColor: '#00A896',
    border: 'none',
    color: '#FFFFFF',
    borderRadius: '6px',
    padding: '0.45rem 1.25rem',
    fontSize: '0.85rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
};
