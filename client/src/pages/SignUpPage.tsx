import React, { useState } from 'react';
import { Alert, Button, Card, Col, Container, Form, Row } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

interface SignUpErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  agree?: string;
}

export default function SignUpPage() {
  useDocumentTitle('Đăng ký tài khoản');
  const navigate = useNavigate();
  const { register, isLoading, error: authError } = useAuthStore();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    agree: true,
  });

  const [fieldErrors, setFieldErrors] = useState<SignUpErrors>({});
  const [errorMsg, setErrorMsg] = useState('');

  const validate = () => {
    const errors: SignUpErrors = {};
    if (!form.name.trim()) errors.name = 'Vui lòng nhập họ và tên.';
    if (!form.email.trim()) {
      errors.email = 'Vui lòng nhập địa chỉ email.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Địa chỉ email không đúng định dạng.';
    }
    if (!form.password) {
      errors.password = 'Vui lòng nhập mật khẩu.';
    } else if (form.password.length < 12) {
      errors.password = 'Mật khẩu cần có ít nhất 12 ký tự.';
    }
    if (!form.confirmPassword) {
      errors.confirmPassword = 'Vui lòng xác nhận lại mật khẩu.';
    } else if (form.password !== form.confirmPassword) {
      errors.confirmPassword = 'Mật khẩu xác nhận không trùng khớp.';
    }
    if (!form.agree) {
      errors.agree = 'Bạn cần đồng ý với Điều khoản dịch vụ và Chính sách bảo mật.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!validate()) return;

    const success = await register(form.name.trim(), form.email.trim(), form.password);
    if (success) {
      navigate('/');
    } else {
      setErrorMsg(useAuthStore.getState().error || 'Đăng ký không thành công. Vui lòng thử lại!');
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
              <h3 className="fw-bold mb-3">Tạo tài khoản để trải nghiệm mua sắm tốt hơn</h3>
              <p className="opacity-75 small mb-4">
                Tham gia cùng hàng triệu người tiêu dùng thông thái tại Zilo ngay hôm nay.
              </p>

              <div className="d-flex flex-column gap-3 small">
                {['Quản lý đơn hàng dễ dàng', 'Lưu sổ địa chỉ nhận hàng', 'Nhận ưu đãi voucher độc quyền'].map((text) => (
                  <div className="d-flex align-items-center gap-2" key={text}>
                    <div
                      className="bg-white text-primary rounded-circle p-1 d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{ width: '22px', height: '22px' }}
                    >
                      <i className="bi bi-check-lg fw-bold" aria-hidden="true"></i>
                    </div>
                    <span>{text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="small opacity-75">
              Bảo mật thông tin khách hàng tuyệt đối.
            </div>
          </Col>

          <Col xs={12} md={7} className="p-4 p-lg-5 bg-white">
            <div className="mb-4">
              <h4 className="fw-bold text-dark">Đăng ký tài khoản</h4>
              <p className="text-muted small mb-0">Điền thông tin để tạo tài khoản mới</p>
            </div>

            {(errorMsg || authError) && (
              <Alert variant="danger" className="py-2 small" role="alert">
                <i className="bi bi-exclamation-triangle-fill me-2" aria-hidden="true"></i>
                {errorMsg || authError}
              </Alert>
            )}

            <Form onSubmit={handleSubmit} noValidate>
              <Form.Group controlId="signup-name" className="mb-3">
                <Form.Label className="small fw-semibold text-muted">Họ và tên</Form.Label>
                <Form.Control
                  type="text"
                  autoComplete="name"
                  placeholder="Nhập họ và tên"
                  value={form.name}
                  disabled={isLoading}
                  isInvalid={Boolean(fieldErrors.name)}
                  onChange={(e) => {
                    setForm({ ...form, name: e.target.value });
                    if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                />
                <Form.Control.Feedback type="invalid">{fieldErrors.name}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group controlId="signup-email" className="mb-3">
                <Form.Label className="small fw-semibold text-muted">Email</Form.Label>
                <Form.Control
                  type="email"
                  autoComplete="email"
                  placeholder="Nhập email"
                  value={form.email}
                  disabled={isLoading}
                  isInvalid={Boolean(fieldErrors.email)}
                  onChange={(e) => {
                    setForm({ ...form, email: e.target.value });
                    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                />
                <Form.Control.Feedback type="invalid">{fieldErrors.email}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group controlId="signup-password" className="mb-3">
                <Form.Label className="small fw-semibold text-muted">Mật khẩu</Form.Label>
                <Form.Control
                  type="password"
                  autoComplete="new-password"
                  placeholder="Nhập mật khẩu (tối thiểu 12 ký tự)"
                  value={form.password}
                  disabled={isLoading}
                  isInvalid={Boolean(fieldErrors.password)}
                  onChange={(e) => {
                    setForm({ ...form, password: e.target.value });
                    if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }}
                />
                <Form.Control.Feedback type="invalid">{fieldErrors.password}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group controlId="signup-confirm-password" className="mb-3">
                <Form.Label className="small fw-semibold text-muted">Xác nhận mật khẩu</Form.Label>
                <Form.Control
                  type="password"
                  autoComplete="new-password"
                  placeholder="Nhập lại mật khẩu"
                  value={form.confirmPassword}
                  disabled={isLoading}
                  isInvalid={Boolean(fieldErrors.confirmPassword)}
                  onChange={(e) => {
                    setForm({ ...form, confirmPassword: e.target.value });
                    if (fieldErrors.confirmPassword) setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                  }}
                />
                <Form.Control.Feedback type="invalid">{fieldErrors.confirmPassword}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group controlId="agreeTerms" className="mb-4 small">
                <Form.Check
                  type="checkbox"
                  checked={form.agree}
                  disabled={isLoading}
                  isInvalid={Boolean(fieldErrors.agree)}
                  onChange={(e) => {
                    setForm({ ...form, agree: e.target.checked });
                    if (fieldErrors.agree) setFieldErrors((prev) => ({ ...prev, agree: undefined }));
                  }}
                  label={
                    <span className="text-muted">
                      Tôi đồng ý với <Link to="/terms" className="text-primary text-decoration-none">Điều khoản dịch vụ</Link> và{' '}
                      <Link to="/privacy" className="text-primary text-decoration-none">Chính sách bảo mật</Link>
                    </span>
                  }
                  feedback={fieldErrors.agree}
                  feedbackType="invalid"
                />
              </Form.Group>

              <Button
                type="submit"
                variant="primary"
                disabled={isLoading}
                className="w-100 py-2 fw-semibold shadow-sm mb-3"
              >
                {isLoading ? 'Đang đăng ký...' : 'Đăng ký'}
              </Button>

              <div className="text-center small text-muted">
                Đã có tài khoản?{' '}
                <Link to="/sign-in" className="text-primary fw-semibold text-decoration-none">
                  Đăng nhập
                </Link>
              </div>
            </Form>
          </Col>
        </Row>
      </Card>
    </Container>
  );
}
