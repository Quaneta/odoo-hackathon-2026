import React, { useState, useEffect } from 'react';
import shareService from '../../services/shareService';

export default function ShareModal({ isOpen, onClose, tripId, tripTitle }) {
  const [shareData, setShareData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && tripId) {
      fetchShareStatus();
    }
  }, [isOpen, tripId]);

  const fetchShareStatus = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await shareService.getShareLink(tripId);
      setShareData(data);
    } catch (err) {
      console.error('Error loading share status:', err);
      setError('Could not retrieve sharing status.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateLink = async () => {
    try {
      setGenerating(true);
      setError('');
      const data = await shareService.generateShareLink(tripId);
      setShareData(data);
    } catch (err) {
      console.error('Error generating share link:', err);
      setError('Failed to generate public share link.');
    } finally {
      setGenerating(false);
    }
  };

  const handleRevokeLink = async () => {
    try {
      setGenerating(true);
      setError('');
      const data = await shareService.revokeShareLink(tripId);
      setShareData(data);
    } catch (err) {
      console.error('Error unsharing trip:', err);
      setError('Failed to disable public sharing.');
    } finally {
      setGenerating(false);
    }
  };

  const getPublicUrl = () => {
    if (!shareData?.share_token) return '';
    const origin = window.location.origin;
    return `${origin}/shared/trips/${shareData.share_token}`;
  };

  const handleCopy = () => {
    const url = getPublicUrl();
    if (!url) return;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (!isOpen) return null;

  const isPublic = Boolean(shareData?.is_active && shareData?.share_token);

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()} id="share-trip-modal">
        <div style={styles.header}>
          <div style={styles.headerTitleGroup}>
            <span style={styles.headerIcon}>🔗</span>
            <h3 style={styles.title}>Share Trip Itinerary</h3>
          </div>
          <button type="button" onClick={onClose} style={styles.closeBtn}>
            ✕
          </button>
        </div>

        <div style={styles.body}>
          {error && <div style={styles.errorBox}>{error}</div>}

          <div style={styles.tripInfoBox}>
            <span style={styles.tripName}>{tripTitle || 'Your Trip'}</span>
            <span
              style={{
                ...styles.statusBadge,
                backgroundColor: isPublic ? '#ECFDF5' : '#F3F4F6',
                color: isPublic ? '#065F46' : '#6B7280',
                border: isPublic ? '1px solid #A7F3D0' : '1px solid #E5E7EB',
              }}
            >
              {isPublic ? '🟢 Public Sharing Active' : '🔒 Private (Not Shared)'}
            </span>
          </div>

          {loading ? (
            <div style={styles.loadingBox}>
              <span>Checking sharing status...</span>
            </div>
          ) : isPublic ? (
            <div style={styles.shareActiveSection}>
              <p style={styles.descText}>
                Anyone with this unique link can view this itinerary in read-only mode without logging in:
              </p>

              <div style={styles.linkContainer}>
                <input
                  type="text"
                  readOnly
                  value={getPublicUrl()}
                  style={styles.urlInput}
                  id="share-link-url-input"
                  onClick={(e) => e.target.select()}
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  style={styles.copyBtn}
                  id="copy-share-link-btn"
                >
                  {copied ? '✓ Copied!' : '📋 Copy Link'}
                </button>
              </div>

              <div style={styles.actionRow}>
                <a
                  href={getPublicUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={styles.openPreviewLink}
                >
                  ↗ Open Public View
                </a>

                <button
                  type="button"
                  onClick={handleRevokeLink}
                  style={styles.unshareBtn}
                  disabled={generating}
                >
                  {generating ? 'Disabling...' : 'Disable Public Link'}
                </button>
              </div>
            </div>
          ) : (
            <div style={styles.shareInactiveSection}>
              <p style={styles.descText}>
                Generate a secure, unpredictable public link to share your trip route, stops, and daily schedules with travel companions or friends.
              </p>

              <button
                type="button"
                onClick={handleGenerateLink}
                style={styles.generateBtn}
                disabled={generating}
                id="generate-share-link-btn"
              >
                {generating ? 'Generating Link...' : '⚡ Generate Public Share Link'}
              </button>
            </div>
          )}

          {/* Privacy Note */}
          <div style={styles.privacyNote}>
            <span style={styles.privacyIcon}>🛡️</span>
            <span>
              <strong>Privacy Assurance:</strong> Public viewers can only inspect itinerary stops and activities. Your email, account credentials, and private budget expense ledger are never exposed.
            </span>
          </div>
        </div>

        <div style={styles.footer}>
          <button type="button" onClick={onClose} style={styles.doneBtn}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 44, 89, 0.65)',
    backdropFilter: 'blur(3px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
    padding: '1rem',
  },
  modal: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    width: '100%',
    maxWidth: '520px',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1.25rem 1.5rem',
    borderBottom: '1px solid #F3F4F6',
  },
  headerTitleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
  },
  headerIcon: {
    fontSize: '1.25rem',
  },
  title: {
    fontSize: '1.2rem',
    fontWeight: 800,
    color: '#0F2C59',
    margin: 0,
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '1.2rem',
    color: '#9CA3AF',
    cursor: 'pointer',
  },
  body: {
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    color: '#991B1B',
    padding: '0.65rem 1rem',
    borderRadius: '8px',
    fontSize: '0.85rem',
    border: '1px solid #FECACA',
  },
  tripInfoBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: '10px',
    padding: '0.85rem 1rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    border: '1px solid #E2E8F0',
    flexWrap: 'wrap',
    gap: '0.5rem',
  },
  tripName: {
    fontSize: '0.95rem',
    fontWeight: 700,
    color: '#0F2C59',
  },
  statusBadge: {
    fontSize: '0.75rem',
    fontWeight: 700,
    padding: '0.25rem 0.65rem',
    borderRadius: '6px',
  },
  loadingBox: {
    textAlign: 'center',
    padding: '2rem',
    color: '#6B7280',
    fontSize: '0.9rem',
  },
  shareActiveSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
  },
  shareInactiveSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    textAlign: 'center',
    padding: '0.5rem 0',
  },
  descText: {
    fontSize: '0.88rem',
    color: '#4B5563',
    lineHeight: 1.45,
    margin: 0,
  },
  linkContainer: {
    display: 'flex',
    gap: '0.5rem',
  },
  urlInput: {
    flex: 1,
    padding: '0.65rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid #CBD5E1',
    backgroundColor: '#F8FAFC',
    fontSize: '0.85rem',
    color: '#1E293B',
    outline: 'none',
    fontFamily: 'monospace',
  },
  copyBtn: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.65rem 1.15rem',
    fontSize: '0.85rem',
    fontWeight: 700,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    boxShadow: '0 2px 6px rgba(15, 44, 89, 0.2)',
  },
  actionRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '0.25rem',
  },
  openPreviewLink: {
    color: '#00A896',
    textDecoration: 'none',
    fontSize: '0.85rem',
    fontWeight: 700,
  },
  unshareBtn: {
    background: 'none',
    border: 'none',
    color: '#EF4444',
    fontSize: '0.8rem',
    fontWeight: 600,
    cursor: 'pointer',
    textDecoration: 'underline',
  },
  generateBtn: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.75rem 1.5rem',
    fontSize: '0.95rem',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 3px 10px rgba(0, 168, 150, 0.3)',
    margin: '0 auto',
  },
  privacyNote: {
    backgroundColor: '#F1F5F9',
    borderRadius: '8px',
    padding: '0.75rem 0.9rem',
    fontSize: '0.78rem',
    color: '#64748B',
    lineHeight: 1.4,
    display: 'flex',
    alignItems: 'flex-start',
    gap: '0.5rem',
  },
  privacyIcon: {
    fontSize: '0.95rem',
    marginTop: '-1px',
  },
  footer: {
    padding: '1rem 1.5rem',
    borderTop: '1px solid #F3F4F6',
    display: 'flex',
    justifyContent: 'flex-end',
    backgroundColor: '#FAFAFA',
  },
  doneBtn: {
    backgroundColor: '#F3F4F6',
    color: '#374151',
    border: '1px solid #D1D5DB',
    padding: '0.5rem 1.25rem',
    borderRadius: '8px',
    fontSize: '0.88rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
};
