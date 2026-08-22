import React from 'react';

export default function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div className="modal-backdrop">
      <div className="modal-content">
        <header className="modal-header">
          <h3>{title}</h3>
          <button onClick={onClose}>&times;</button>
        </header>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
