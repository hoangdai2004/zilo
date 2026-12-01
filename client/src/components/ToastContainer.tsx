import React from 'react';
import { Toast, ToastContainer as BsToastContainer } from 'react-bootstrap';
import { ToastItem, useToastStore } from '../store/useToastStore';

export default function ToastContainer() {
  const { toasts, removeToast } = useToastStore();

  if (!toasts.length) return null;

  const getIcon = (type: ToastItem['type']) => {
    switch (type) {
      case 'success':
        return 'bi-check-circle-fill text-success';
      case 'error':
        return 'bi-x-circle-fill text-danger';
      case 'warning':
        return 'bi-exclamation-triangle-fill text-warning';
      default:
        return 'bi-info-circle-fill text-primary';
    }
  };

  return (
    <BsToastContainer
      position="top-end"
      className="p-3 position-fixed"
      style={{ zIndex: 1090, maxWidth: '380px', width: '100%' }}
    >
      {toasts.map((item) => (
        <Toast
          key={item.id}
          onClose={() => removeToast(item.id)}
          show
          className="bg-white border shadow-sm rounded-3"
        >
          <Toast.Body className="d-flex align-items-start gap-2 p-3">
            <i className={`bi ${getIcon(item.type)} fs-5 flex-shrink-0`} aria-hidden="true"></i>
            <div className="flex-grow-1 min-w-0">
              {item.title && <div className="fw-bold small text-dark">{item.title}</div>}
              <div className="small text-muted" style={{ lineHeight: 1.4 }}>{item.message}</div>
            </div>
            <button
              type="button"
              className="btn-close btn-close-sm ms-auto flex-shrink-0"
              aria-label="Đóng thông báo"
              onClick={() => removeToast(item.id)}
            />
          </Toast.Body>
        </Toast>
      ))}
    </BsToastContainer>
  );
}
