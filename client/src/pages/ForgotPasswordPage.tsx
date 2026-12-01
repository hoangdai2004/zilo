import React, { useState } from 'react';
import { Alert, Button, Card, Container, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function ForgotPasswordPage() {
  useDocumentTitle('Quên mật khẩu');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setEmailError('');

    const trimmed = email.trim();
    if (!trimmed) {
      setEmailError('Vui lòng nhập email tài khoản.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError('Email không đúng định dạng.');
      return;
    }

    setIsSubmitting(true);
    try {
      setMessage(await api.auth.sendPasswordResetLink(trimmed));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Không thể gửi yêu cầu đặt lại mật khẩu.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Container className="py-5 d-flex align-items-center justify-content-center" style={{ minHeight: '80vh' }}>
      <Card className="sh-card-static border-0 shadow-lg p-4 p-md-5 w-100" style={{ maxWidth: 520 }}>
        <Link to="/sign-in" className="d-inline-block text-decoration-none mb-4" aria-label="Về trang đăng nhập">
          <img
            src="/logo.png"
            alt="Zilo Logo"
            style={{ height: '42px', width: 'auto', objectFit: 'contain' }}
          />
        </Link>
        <h1 className="h4 fw-bold">Quên mật khẩu?</h1>
        <p className="text-muted small">
          Nhập email tài khoản. Nếu email đã đăng ký, chúng tôi sẽ gửi liên kết đặt lại mật khẩu.
        </p>

        {error && <Alert variant="danger" className="py-2 small" role="alert">{error}</Alert>}
        {message && <Alert variant="success" className="py-2 small" role="status">{message}</Alert>}

        <Form onSubmit={handleSubmit} noValidate>
          <Form.Group controlId="reset-email" className="mb-3">
            <Form.Label className="small fw-semibold">Email</Form.Label>
            <Form.Control
              type="email"
              autoComplete="email"
              maxLength={255}
              value={email}
              disabled={isSubmitting}
              isInvalid={Boolean(emailError)}
              onChange={(event) => {
                setEmail(event.target.value);
                if (emailError) setEmailError('');
              }}
            />
            <Form.Control.Feedback type="invalid">{emailError}</Form.Control.Feedback>
          </Form.Group>
          <Button type="submit" variant="primary" className="w-100" disabled={isSubmitting}>
            {isSubmitting ? 'Đang gửi...' : 'Gửi liên kết đặt lại mật khẩu'}
          </Button>
        </Form>

        <div className="text-center small mt-4">
          <Link to="/sign-in" className="text-decoration-none">
            <i className="bi bi-arrow-left me-1" aria-hidden="true"></i>Quay lại đăng nhập
          </Link>
        </div>
      </Card>
    </Container>
  );
}
