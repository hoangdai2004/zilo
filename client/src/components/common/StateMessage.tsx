import React from 'react';
import { Alert, Button, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ title = 'Đã xảy ra lỗi', message, onRetry }: ErrorStateProps) {
  return (
    <Alert variant="danger" className="rounded-3 border-0 shadow-sm p-4" role="alert">
      <div className="d-flex align-items-start gap-3">
        <i className="bi bi-exclamation-octagon-fill fs-3 text-danger flex-shrink-0"></i>
        <div className="flex-grow-1">
          <h6 className="fw-bold mb-1">{title}</h6>
          <p className="mb-0 small">{message}</p>
        </div>
        {onRetry && (
          <Button variant="outline-danger" size="sm" onClick={onRetry} className="flex-shrink-0">
            <i className="bi bi-arrow-clockwise me-1"></i> Thử lại
          </Button>
        )}
      </div>
    </Alert>
  );
}

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon = 'bi-inbox',
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}: EmptyStateProps) {
  return (
    <Card className="sh-card-static border-0 text-center p-4 p-md-5 mx-auto">
      <Card.Body>
        <i className={`bi ${icon} text-muted display-3 mb-3 d-block`}></i>
        <h5 className="fw-bold text-dark mb-2">{title}</h5>
        {description && <p className="text-muted small mb-3 mx-auto" style={{ maxWidth: '420px' }}>{description}</p>}
        {actionLabel && actionTo && (
          <Link to={actionTo} className="btn btn-primary px-4">
            {actionLabel}
          </Link>
        )}
        {actionLabel && onAction && !actionTo && (
          <Button variant="outline-primary" size="sm" onClick={onAction} className="px-4">
            {actionLabel}
          </Button>
        )}
      </Card.Body>
    </Card>
  );
}
