import React, { useState } from 'react';
import { Alert, Button, Card, Col, Container, Form, InputGroup, Row } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function SignInPage() {
  useDocumentTitle('Đăng nhập');
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading, error: authError } = useAuthStore();

  const [form, setForm] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const validate = () => {
    const errors: { email?: string; password?: string } = {};
    if (!form.email.trim()) {
      errors.email = 'Vui lòng nhập địa chỉ email.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Địa chỉ email không đúng định dạng.';
    }
    if (!form.password) {
      errors.password = 'Vui lòng nhập mật khẩu.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!validate()) return;

    const success = await login(form.email.trim(), form.password);
    if (success) {
      const returnLocation = (location.state as { from?: { pathname?: string; search?: string } } | null)?.from;
      const authenticatedUser = useAuthStore.getState().user;
      const returnTo = returnLocation
        ? `${returnLocation.pathname || '/'}${returnLocation.search || ''}`
        : authenticatedUser?.role === 'admin' ? '/admin' : '/';
      navigate(returnTo, { replace: true });
    } else {
      setErrorMsg(useAuthStore.getState().error || 'Đăng nhập không thành công. Vui lòng thử lại!');
    }
  };

  return (
    <Container className="py-5 d-flex align-items-center justify-content-center" style={{ minHeight: '85vh' }}>
      <Card className="sh-card-static border-0 overflow-hidden shadow-lg w-100" style={{ maxWidth: '900px' }}>
        <Row className="g-0">
          <Col
            md={5}
            className="d-none d-md-flex flex-column justify-content-between p-5 text-white"
            style={{ background: 'linear-gradient(135deg, #6d28d9 0%, #2e1065 100%)' }}
          >
            <div>
              <Link to="/" className="d-inline-block mb-4" aria-label="Về trang chủ Zilo">
                <img
                  src="/logo.png"
                  alt="Zilo Logo"
                  className="bg-white rounded-3 p-2 shadow-sm"
                  style={{ height: '46px', width: 'auto', objectFit: 'contain' }}
                />
              </Link>
              <h3 className="fw-bold mb-2">Chào mừng trở lại!</h3>
              <p className="opacity-75 small">
                Đăng nhập để tiếp tục trải nghiệm mua sắm tiện ích và nhận ngập tràn ưu đãi từ Zilo.
              </p>
            </div>

            <div className="text-center my-4">
              <i className="bi bi-cart4 display-1 opacity-50" aria-hidden="true"></i>
            </div>

            <div className="small opacity-75">
              Hệ thống mua sắm trực tuyến chính hãng &amp; tin cậy số 1.
            </div>
          </Col>

          <Col xs={12} md={7} className="p-4 p-lg-5 bg-white">
            <div className="mb-4">
              <h4 className="fw-bold text-dark">Đăng nhập</h4>
              <p className="text-muted small mb-0">Nhập thông tin tài khoản của bạn để tiếp tục</p>
            </div>

            {(errorMsg || authError) && (
              <Alert variant="danger" className="py-2 small" role="alert">
                <i className="bi bi-exclamation-triangle-fill me-2" aria-hidden="true"></i>
                {errorMsg || authError}
              </Alert>
            )}

            <Form onSubmit={handleSubmit} noValidate>
              <Form.Group controlId="signin-email" className="mb-3">
                <Form.Label className="small fw-semibold text-muted">Email</Form.Label>
                <InputGroup hasValidation>
                  <InputGroup.Text className="bg-light text-muted">
                    <i className="bi bi-envelope" aria-hidden="true"></i>
                  </InputGroup.Text>
                  <Form.Control
                    type="email"
                    autoComplete="email"
                    placeholder="name@example.com"
                    value={form.email}
                    disabled={isLoading}
                    isInvalid={Boolean(fieldErrors.email)}
                    onChange={(e) => {
                      setForm({ ...form, email: e.target.value });
                      if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                  />
                  <Form.Control.Feedback type="invalid">{fieldErrors.email}</Form.Control.Feedback>
                </InputGroup>
              </Form.Group>

              <Form.Group controlId="signin-password" className="mb-3">
                <div className="d-flex align-items-center justify-content-between mb-1">
                  <Form.Label className="small fw-semibold text-muted mb-0">Mật khẩu</Form.Label>
                  <Link to="/forgot-password" className="small text-primary text-decoration-none">
                    Quên mật khẩu?
                  </Link>
                </div>
                <InputGroup hasValidation>
                  <InputGroup.Text className="bg-light text-muted">
                    <i className="bi bi-lock" aria-hidden="true"></i>
                  </InputGroup.Text>
                  <Form.Control
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={form.password}
                    disabled={isLoading}
                    isInvalid={Boolean(fieldErrors.password)}
                    onChange={(e) => {
                      setForm({ ...form, password: e.target.value });
                      if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
                    }}
                  />
                  <Button
                    variant="light"
                    type="button"
                    className="border text-muted"
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true"></i>
                  </Button>
                  <Form.Control.Feedback type="invalid">{fieldErrors.password}</Form.Control.Feedback>
                </InputGroup>
              </Form.Group>

              <Button
                type="submit"
                variant="primary"
                disabled={isLoading}
                className="w-100 py-2 fw-semibold shadow-sm mb-4"
              >
                {isLoading ? 'Đang xác thực...' : 'Đăng nhập'}
              </Button>

              <div className="text-center small text-muted">
                Chưa có tài khoản?{' '}
                <Link to="/sign-up" className="text-primary fw-semibold text-decoration-none">
                  Đăng ký ngay
                </Link>
              </div>
            </Form>
          </Col>
        </Row>
      </Card>
    </Container>
  );
}
