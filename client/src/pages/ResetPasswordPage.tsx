import React, { useState } from 'react';
import { Alert, Button, Card, Container, Form } from 'react-bootstrap';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

interface ResetErrors {
  email?: string;
  password?: string;
  passwordConfirmation?: string;
}

export default function ResetPasswordPage() {
  useDocumentTitle('Đặt lại mật khẩu');
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [fieldErrors, setFieldErrors] = useState<ResetErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const validate = () => {
    const errors: ResetErrors = {};
    if (!email.trim()) errors.email = 'Vui lòng nhập email.';
    if (!password) {
      errors.password = 'Vui lòng nhập mật khẩu mới.';
    } else if (password.length < 12) {
      errors.password = 'Mật khẩu mới cần ít nhất 12 ký tự.';
    }
    if (!passwordConfirmation) {
      errors.passwordConfirmation = 'Vui lòng xác nhận mật khẩu mới.';
    } else if (password !== passwordConfirmation) {
      errors.passwordConfirmation = 'Mật khẩu xác nhận không khớp.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!token) {
      setError('Liên kết đặt lại mật khẩu không hợp lệ hoặc thiếu token.');
      return;
    }
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      setMessage(await api.auth.resetPassword({
        token,
        email: email.trim(),
        password,
        passwordConfirmation,
      }));
      setPassword('');
      setPasswordConfirmation('');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Không thể đặt lại mật khẩu.');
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
        <h1 className="h4 fw-bold">Tạo mật khẩu mới</h1>
        <p className="text-muted small">Liên kết đặt lại mật khẩu có hiệu lực trong 60 phút và chỉ sử dụng được một lần.</p>

        {error && <Alert variant="danger" className="py-2 small" role="alert">{error}</Alert>}
        {message && (
          <Alert variant="success" className="py-2 small" role="status">
            {message} <Link to="/sign-in" className="alert-link">Đăng nhập</Link>
          </Alert>
        )}

        <Form onSubmit={handleSubmit} noValidate>
          <Form.Group controlId="reset-email" className="mb-3">
            <Form.Label className="small fw-semibold">Email</Form.Label>
            <Form.Control
              type="email"
              autoComplete="email"
              maxLength={255}
              value={email}
              disabled={isSubmitting}
              isInvalid={Boolean(fieldErrors.email)}
              onChange={(event) => {
                setEmail(event.target.value);
                if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
              }}
            />
            <Form.Control.Feedback type="invalid">{fieldErrors.email}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="new-password" className="mb-3">
            <Form.Label className="small fw-semibold">Mật khẩu mới</Form.Label>
            <Form.Control
              type="password"
              autoComplete="new-password"
              maxLength={255}
              value={password}
              disabled={isSubmitting}
              isInvalid={Boolean(fieldErrors.password)}
              onChange={(event) => {
                setPassword(event.target.value);
                if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
              }}
            />
            <Form.Control.Feedback type="invalid">{fieldErrors.password}</Form.Control.Feedback>
            <Form.Text className="text-muted">Ít nhất 12 ký tự.</Form.Text>
          </Form.Group>

          <Form.Group controlId="confirm-password" className="mb-4">
            <Form.Label className="small fw-semibold">Xác nhận mật khẩu mới</Form.Label>
            <Form.Control
              type="password"
              autoComplete="new-password"
              maxLength={255}
              value={passwordConfirmation}
              disabled={isSubmitting}
              isInvalid={Boolean(fieldErrors.passwordConfirmation)}
              onChange={(event) => {
                setPasswordConfirmation(event.target.value);
                if (fieldErrors.passwordConfirmation) setFieldErrors((p) => ({ ...p, passwordConfirmation: undefined }));
              }}
            />
            <Form.Control.Feedback type="invalid">{fieldErrors.passwordConfirmation}</Form.Control.Feedback>
          </Form.Group>

          <Button
            type="submit"
            variant="primary"
            className="w-100"
            disabled={isSubmitting || !token || Boolean(message)}
          >
            {isSubmitting ? 'Đang cập nhật...' : 'Đặt lại mật khẩu'}
          </Button>
        </Form>

        <div className="text-center small mt-4">
          <Link to="/forgot-password" className="text-decoration-none">Yêu cầu liên kết mới</Link>
        </div>
      </Card>
    </Container>
  );
}
