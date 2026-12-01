import React, { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Col, Container, Form, Placeholder, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { api } from '../services/api';
import { Address } from '../types';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { toast } from '../store/useToastStore';
import AddressSelector, { AddressFieldsErrors, AddressFieldsValue } from '../components/common/AddressSelector';
import CouponInputBox from '../components/common/CouponInputBox';
import { EmptyState } from '../components/common/StateMessage';

interface CheckoutFieldErrors extends AddressFieldsErrors {
  name?: string;
  phone?: string;
}

export default function CheckoutPage() {
  useDocumentTitle('Thanh toán đơn hàng');
  const { user } = useAuthStore();
  const { items, getSubtotal, getDiscount, getShippingFee, getTotal, removeItems } = useCartStore();

  const selectedItems = items.filter((i) => i.selected);

  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [selectedSavedId, setSelectedSavedId] = useState<string | number | 'custom'>('custom');

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [addressFields, setAddressFields] = useState<AddressFieldsValue>({
    city: '',
    district: '',
    ward: '',
    addressLine: '',
  });
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'vnpay' | 'momo'>('cod');
  const [note, setNote] = useState('');

  const [fieldErrors, setFieldErrors] = useState<CheckoutFieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const applySavedAddress = (addr: Address) => {
    setSelectedSavedId(addr.id);
    setName(addr.recipientName);
    setPhone(addr.phone);
    setAddressFields({
      city: addr.city || '',
      district: addr.district || '',
      ward: addr.ward || '',
      addressLine: addr.addressLine || '',
    });
    setFieldErrors({});
  };

  useEffect(() => {
    let active = true;
    setLoadingAddresses(true);
    api.addresses.getAll()
      .then((addresses) => {
        if (!active) return;
        setSavedAddresses(addresses);
        const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0];
        if (defaultAddress) {
          applySavedAddress(defaultAddress);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? `Không tải được địa chỉ đã lưu: ${error.message}`
              : 'Không tải được địa chỉ đã lưu. Bạn có thể nhập địa chỉ thủ công.'
          );
        }
      })
      .finally(() => {
        if (active) setLoadingAddresses(false);
      });
    return () => { active = false; };
  }, [user?.id]);

  const validateCheckout = (): boolean => {
    const errors: CheckoutFieldErrors = {};
    if (!name.trim()) {
      errors.name = 'Vui lòng nhập họ và tên người nhận.';
    }
    const cleanPhone = phone.trim().replace(/\s+/g, '');
    if (!cleanPhone) {
      errors.phone = 'Vui lòng nhập số điện thoại nhận hàng.';
    } else if (!/^[0-9+]{9,15}$/.test(cleanPhone)) {
      errors.phone = 'Số điện thoại không đúng định dạng (9-15 chữ số).';
    }
    if (!addressFields.city.trim()) {
      errors.city = 'Vui lòng chọn Tỉnh / Thành phố.';
    }
    if (!addressFields.district.trim()) {
      errors.district = 'Vui lòng chọn hoặc nhập Quận / Huyện.';
    }
    if (!addressFields.ward.trim()) {
      errors.ward = 'Vui lòng chọn hoặc nhập Phường / Xã.';
    }
    if (!addressFields.addressLine.trim()) {
      errors.addressLine = 'Vui lòng nhập số nhà, tên đường cụ thể.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!validateCheckout()) {
      toast.warning('Vui lòng kiểm tra lại thông tin giao hàng.');
      return;
    }

    const fullShippingAddress = [
      addressFields.addressLine.trim(),
      addressFields.ward.trim(),
      addressFields.district.trim(),
      addressFields.city.trim(),
    ]
      .filter(Boolean)
      .join(', ');

    setLoading(true);
    try {
      const order = await api.orders.create({
        userId: user?.id || 1,
        customerName: name.trim(),
        customerPhone: phone.trim(),
        shippingAddress: fullShippingAddress,
        paymentMethod,
        items: selectedItems,
        couponCode: useCartStore.getState().coupon?.code,
        note: note.trim(),
        subtotal: getSubtotal(),
        discount: getDiscount(),
        total: getTotal(),
      });

      removeItems(selectedItems.map((item) => item.id));

      if (order.paymentUrl && paymentMethod === 'vnpay') {
        window.location.href = order.paymentUrl;
        return;
      }

      toast.success('Đặt hàng thành công!');
      setOrderSuccess(order.id);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Có lỗi xảy ra khi tạo đơn hàng.';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (orderSuccess) {
    return (
      <Container className="py-5 text-center">
        <Card className="sh-card-static border-0 p-4 p-md-5 mx-auto" style={{ maxWidth: '600px' }}>
          <div className="text-success display-1 mb-3">
            <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
          </div>
          <h3 className="fw-bold text-dark">Đặt hàng thành công!</h3>
          <p className="text-muted">
            Mã đơn hàng của bạn là <strong className="text-primary">{orderSuccess}</strong>.
            Chúng tôi sẽ liên hệ để xác nhận và giao hàng trong thời gian sớm nhất.
          </p>
          <div className="d-flex justify-content-center gap-3 mt-3">
            <Link to="/" className="btn btn-primary px-4">
              Về trang chủ
            </Link>
            <Link to="/profile?tab=orders" className="btn btn-outline-secondary px-4">
              Xem đơn hàng
            </Link>
          </div>
        </Card>
      </Container>
    );
  }

  if (selectedItems.length === 0) {
    return (
      <Container className="py-5">
        <EmptyState
          icon="bi-bag-x"
          title="Chưa có sản phẩm nào được chọn để thanh toán"
          description="Hãy quay lại giỏ hàng và chọn ít nhất một sản phẩm để tiếp tục."
          actionLabel="Quay lại giỏ hàng"
          actionTo="/cart"
        />
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <h3 className="fw-bold mb-4">Thanh toán đơn hàng</h3>
      {errorMessage && (
        <Alert variant="danger" role="alert">
          {errorMessage}
        </Alert>
      )}

      <Form onSubmit={handleSubmit} noValidate>
        <Row className="g-4">
          {/* Left: Shipping & Payment */}
          <Col xs={12} lg={7}>
            <Card className="sh-card-static border-0 p-4 mb-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
                <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                  <i className="bi bi-geo-alt-fill text-primary" aria-hidden="true"></i>
                  <span>Thông tin giao hàng</span>
                </h5>
                <Link to="/profile?tab=address" className="small text-primary text-decoration-none">
                  Quản lý sổ địa chỉ
                </Link>
              </div>

              {/* Saved Address Quick Selector */}
              {loadingAddresses ? (
                <Placeholder animation="glow" className="mb-3 d-block">
                  <Placeholder xs={12} className="rounded" style={{ height: '38px' }} />
                </Placeholder>
              ) : savedAddresses.length > 0 && (
                <Form.Group controlId="checkout-saved-address" className="mb-3">
                  <Form.Label className="small fw-semibold text-muted">Chọn nhanh từ sổ địa chỉ</Form.Label>
                  <Form.Select
                    value={String(selectedSavedId)}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'custom') {
                        setSelectedSavedId('custom');
                        return;
                      }
                      const found = savedAddresses.find((a) => String(a.id) === val);
                      if (found) applySavedAddress(found);
                    }}
                  >
                    {savedAddresses.map((addr) => (
                      <option key={addr.id} value={addr.id}>
                        {addr.recipientName} ({addr.phone}) - {addr.addressLine}, {addr.ward}, {addr.district}, {addr.city}
                        {addr.isDefault ? ' [Mặc định]' : ''}
                      </option>
                    ))}
                    <option value="custom">+ Nhập địa chỉ giao hàng khác</option>
                  </Form.Select>
                </Form.Group>
              )}

              <Row className="g-3 mb-3">
                <Col xs={12} md={6}>
                  <Form.Group controlId="checkout-name">
                    <Form.Label className="small fw-semibold">
                      Họ và tên người nhận <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Control
                      type="text"
                      autoComplete="name"
                      value={name}
                      isInvalid={Boolean(fieldErrors.name)}
                      disabled={loading}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                    />
                    <Form.Control.Feedback type="invalid">{fieldErrors.name}</Form.Control.Feedback>
                  </Form.Group>
                </Col>

                <Col xs={12} md={6}>
                  <Form.Group controlId="checkout-phone">
                    <Form.Label className="small fw-semibold">
                      Số điện thoại <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Control
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      isInvalid={Boolean(fieldErrors.phone)}
                      disabled={loading}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (fieldErrors.phone) setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                      }}
                    />
                    <Form.Control.Feedback type="invalid">{fieldErrors.phone}</Form.Control.Feedback>
                  </Form.Group>
                </Col>
              </Row>

              <AddressSelector
                idPrefix="checkout"
                value={addressFields}
                errors={fieldErrors}
                disabled={loading}
                onChange={(next) => {
                  setSelectedSavedId('custom');
                  setAddressFields(next);
                  setFieldErrors((prev) => ({
                    ...prev,
                    city: next.city ? undefined : prev.city,
                    district: next.district ? undefined : prev.district,
                    ward: next.ward ? undefined : prev.ward,
                    addressLine: next.addressLine ? undefined : prev.addressLine,
                  }));
                }}
              />

              <Form.Group controlId="checkout-note" className="mt-3">
                <Form.Label className="small fw-semibold">Ghi chú giao hàng (tuỳ chọn)</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  placeholder="Ví dụ: Giao vào giờ hành chính..."
                  value={note}
                  disabled={loading}
                  onChange={(e) => setNote(e.target.value)}
                />
              </Form.Group>
            </Card>

            {/* Payment Method */}
            <Card className="sh-card-static border-0 p-4">
              <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                <i className="bi bi-credit-card-2-front-fill text-primary" aria-hidden="true"></i>
                <span>Phương thức thanh toán</span>
              </h5>

              <div className="d-flex flex-column gap-2">
                <label
                  htmlFor="pay-cod"
                  className={`card p-3 border cursor-pointer ${paymentMethod === 'cod' ? 'border-primary bg-primary-subtle' : ''}`}
                >
                  <Form.Check
                    type="radio"
                    id="pay-cod"
                    name="paymentMethod"
                    checked={paymentMethod === 'cod'}
                    disabled={loading}
                    onChange={() => setPaymentMethod('cod')}
                    label={
                      <div>
                        <div className="fw-semibold text-dark">Thanh toán khi nhận hàng (COD)</div>
                        <small className="text-muted">Bạn chỉ thanh toán khi nhận được hàng tận tay.</small>
                      </div>
                    }
                  />
                </label>

                <label
                  htmlFor="pay-vnpay"
                  className={`card p-3 border cursor-pointer ${paymentMethod === 'vnpay' ? 'border-primary bg-primary-subtle' : ''}`}
                >
                  <Form.Check
                    type="radio"
                    id="pay-vnpay"
                    name="paymentMethod"
                    checked={paymentMethod === 'vnpay'}
                    disabled={loading}
                    onChange={() => setPaymentMethod('vnpay')}
                    label={
                      <div>
                        <div className="fw-semibold text-dark d-flex align-items-center gap-2">
                          <span>Cổng thanh toán VNPay (ATM / QR Code / Thẻ ngân hàng)</span>
                          <Badge bg="primary">Sandbox</Badge>
                        </div>
                        <small className="text-muted">Chuyển hướng an toàn sang cổng thanh toán VNPay Sandbox.</small>
                      </div>
                    }
                  />
                </label>

                <label
                  htmlFor="pay-momo"
                  className="card p-3 border opacity-75 bg-light"
                >
                  <Form.Check
                    type="radio"
                    id="pay-momo"
                    name="paymentMethod"
                    checked={paymentMethod === 'momo'}
                    disabled
                    onChange={() => setPaymentMethod('momo')}
                    label={
                      <div>
                        <div className="fw-semibold text-muted">Ví điện tử MoMo</div>
                        <small className="text-muted">Chưa được cấu hình cổng thanh toán.</small>
                      </div>
                    }
                  />
                </label>
              </div>
            </Card>
          </Col>

          {/* Right: Summary & Coupon */}
          <Col xs={12} lg={5}>
            <Card className="sh-card-static border-0 p-4 mb-3">
              <CouponInputBox idPrefix="checkout-coupon" />
            </Card>

            <Card className="sh-card-static border-0 p-4">
              <h5 className="fw-bold border-bottom pb-2 mb-3">Đơn hàng của bạn ({selectedItems.length})</h5>

              <div className="d-flex flex-column gap-3 mb-3" style={{ maxHeight: '280px', overflowY: 'auto' }}>
                {selectedItems.map((item) => (
                  <div key={item.id} className="d-flex align-items-center gap-3">
                    <img
                      src={item.thumbnail}
                      alt={item.name}
                      loading="lazy"
                      className="rounded border flex-shrink-0"
                      style={{ width: '50px', height: '50px', objectFit: 'contain' }}
                    />
                    <div className="flex-grow-1 min-w-0">
                      <div className="fw-semibold small text-truncate">{item.name}</div>
                      <small className="text-muted">
                        SL: {item.quantity} x {item.price.toLocaleString('vi-VN')} ₫
                      </small>
                    </div>
                    <div className="fw-bold text-dark small flex-shrink-0">
                      {(item.price * item.quantity).toLocaleString('vi-VN')} ₫
                    </div>
                  </div>
                ))}
              </div>

              <hr />

              <div className="d-flex justify-content-between mb-2 small text-muted">
                <span>Tạm tính</span>
                <span className="text-dark fw-semibold">{getSubtotal().toLocaleString('vi-VN')} ₫</span>
              </div>
              <div className="d-flex justify-content-between mb-2 small text-muted">
                <span>Giảm giá</span>
                <span className="text-success fw-semibold">-{getDiscount().toLocaleString('vi-VN')} ₫</span>
              </div>
              <div className="d-flex justify-content-between mb-3 small text-muted">
                <span>Phí vận chuyển</span>
                <span className="text-dark fw-semibold">
                  {getShippingFee() === 0 ? 'Miễn phí' : `${getShippingFee().toLocaleString('vi-VN')} ₫`}
                </span>
              </div>

              <div className="border-top pt-3 d-flex justify-content-between align-items-center mb-4">
                <span className="fw-bold fs-6 text-dark">Tổng thanh toán</span>
                <span className="fs-4 fw-bold text-danger">
                  {getTotal().toLocaleString('vi-VN')} ₫
                </span>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={loading}
                className="w-100 fw-bold shadow-sm"
              >
                {loading ? 'Đang xử lý đơn hàng...' : 'Xác nhận đặt hàng'}
              </Button>
            </Card>
          </Col>
        </Row>
      </Form>
    </Container>
  );
}
