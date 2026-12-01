import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Col, Container, Form, ListGroup, Modal, ProgressBar, Row } from 'react-bootstrap';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Address, Coupon, Order, Product } from '../types';
import { api } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { useProductStore } from '../store/useProductStore';
import { toast } from '../store/useToastStore';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import OrderInvoiceModal from '../components/OrderInvoiceModal';
import AddressSelector, { AddressFieldsErrors } from '../components/common/AddressSelector';
import { OrderListSkeleton } from '../components/common/Skeletons';
import { EmptyState, ErrorState } from '../components/common/StateMessage';

type ProfileTab = 'info' | 'orders' | 'address' | 'vouchers' | 'wishlist' | 'password';

const emptyAddress: Omit<Address, 'id'> = {
  recipientName: '',
  phone: '',
  addressLine: '',
  ward: '',
  district: '',
  city: '',
  isDefault: false,
};

interface AddressFormErrors extends AddressFieldsErrors {
  recipientName?: string;
  phone?: string;
}

export default function ProfilePage() {
  useDocumentTitle('Tài khoản & Đơn hàng của tôi');
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab') as ProfileTab | null;
  const { user, updateProfile, logout } = useAuthStore();
  const { setWishlist, toggleWishlist } = useProductStore();

  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<Order | null>(null);
  const [cancelTargetOrder, setCancelTargetOrder] = useState<Order | null>(null);
  const [cancellingOrder, setCancellingOrder] = useState(false);

  const [activeMenu, setActiveMenu] = useState<ProfileTab>(
    requestedTab && ['info', 'orders', 'address', 'vouchers', 'wishlist', 'password'].includes(requestedTab)
      ? requestedTab
      : 'info'
  );

  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);

  const [formData, setFormData] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [profileErrors, setProfileErrors] = useState<{ name?: string; phone?: string }>({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [addressForm, setAddressForm] = useState(emptyAddress);
  const [addressErrors, setAddressErrors] = useState<AddressFormErrors>({});
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  const [passwordForm, setPasswordForm] = useState({ current: '', next: '', confirm: '' });
  const [passwordErrors, setPasswordErrors] = useState<{ current?: string; next?: string; confirm?: string }>({});
  const [savingPassword, setSavingPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    setFormData({ name: user?.name || '', phone: user?.phone || '' });
  }, [user]);

  useEffect(() => {
    if (requestedTab && ['info', 'orders', 'address', 'vouchers', 'wishlist', 'password'].includes(requestedTab)) {
      setActiveMenu(requestedTab);
    }
  }, [requestedTab]);

  const loadTabData = useCallback(async () => {
    if (activeMenu === 'info' || activeMenu === 'password') return;
    setErrorMessage('');
    setLoading(true);
    try {
      if (activeMenu === 'orders') {
        setOrders(await api.orders.getAll());
      } else if (activeMenu === 'address') {
        setAddresses(await api.addresses.getAll());
      } else if (activeMenu === 'vouchers') {
        setCoupons(await api.coupons.getAll());
      } else if (activeMenu === 'wishlist') {
        const wishlistData = await api.wishlist.getAll();
        setWishlist(wishlistData.map((product) => product.id));
        setWishlistProducts(wishlistData);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Không thể tải dữ liệu tài khoản.');
    } finally {
      setLoading(false);
    }
  }, [activeMenu, setWishlist]);

  useEffect(() => {
    setSuccessMessage('');
    void loadTabData();
  }, [loadTabData]);

  const handleSaveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    const errors: { name?: string; phone?: string } = {};
    if (!formData.name.trim()) errors.name = 'Vui lòng nhập họ và tên.';
    if (formData.phone.trim() && !/^[0-9+ ]{9,15}$/.test(formData.phone.trim())) {
      errors.phone = 'Số điện thoại không đúng định dạng.';
    }
    setProfileErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSavingProfile(true);
    try {
      await updateProfile({ name: formData.name.trim(), phone: formData.phone.trim() });
      setSuccessMessage('Cập nhật thông tin thành công.');
      toast.success('Đã cập nhật thông tin cá nhân.');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Không thể cập nhật thông tin.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage('');
    const errors: AddressFormErrors = {};
    if (!addressForm.recipientName.trim()) errors.recipientName = 'Vui lòng nhập tên người nhận.';
    if (!addressForm.phone.trim()) {
      errors.phone = 'Vui lòng nhập số điện thoại.';
    } else if (!/^[0-9+ ]{9,15}$/.test(addressForm.phone.trim())) {
      errors.phone = 'Số điện thoại không hợp lệ.';
    }
    if (!addressForm.city.trim()) errors.city = 'Vui lòng chọn Tỉnh / Thành phố.';
    if (!addressForm.district.trim()) errors.district = 'Vui lòng chọn Quận / Huyện.';
    if (!addressForm.ward.trim()) errors.ward = 'Vui lòng chọn Phường / Xã.';
    if (!addressForm.addressLine.trim()) errors.addressLine = 'Vui lòng nhập địa chỉ cụ thể.';

    setAddressErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSavingAddress(true);
    try {
      const created = await api.addresses.create({
        ...addressForm,
        recipientName: addressForm.recipientName.trim(),
        phone: addressForm.phone.trim(),
        addressLine: addressForm.addressLine.trim(),
      });
      setAddresses((current) =>
        addressForm.isDefault
          ? [...current.map((address) => ({ ...address, isDefault: false })), created]
          : [...current, created]
      );
      setAddressForm(emptyAddress);
      setAddressErrors({});
      setShowAddressForm(false);
      toast.success('Đã thêm địa chỉ giao hàng mới.');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Không thể thêm địa chỉ.');
    } finally {
      setSavingAddress(false);
    }
  };

  const handleSetDefaultAddress = async (address: Address) => {
    try {
      await api.addresses.setDefault(address.id);
      setAddresses((current) => current.map((item) => ({ ...item, isDefault: item.id === address.id })));
      toast.success('Đã đặt làm địa chỉ mặc định.');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Không thể cập nhật địa chỉ mặc định.');
    }
  };

  const handleDeleteAddress = async (id: string | number) => {
    try {
      await api.addresses.delete(id);
      setAddresses((current) => current.filter((address) => address.id !== id));
      toast.info('Đã xóa địa chỉ.');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Không thể xóa địa chỉ.');
    }
  };

  const handleConfirmCancelOrder = async () => {
    if (!cancelTargetOrder) return;
    setCancellingOrder(true);
    setErrorMessage('');
    try {
      await api.orders.cancel(cancelTargetOrder);
      setOrders((current) =>
        current.map((item) => (item.id === cancelTargetOrder.id ? { ...item, status: 'cancelled' } : item))
      );
      toast.success(`Đã hủy đơn hàng ${cancelTargetOrder.id}.`);
      setCancelTargetOrder(null);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Không thể hủy đơn hàng.');
    } finally {
      setCancellingOrder(false);
    }
  };

  const handlePayVNPay = async (order: Order) => {
    try {
      const url = await api.payment.createVNPayUrl(order.id);
      if (url) window.location.href = url;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không thể chuyển đến cổng VNPay.');
    }
  };

  const handleRemoveWishlist = async (product: Product) => {
    setErrorMessage('');
    try {
      await toggleWishlist(product.id);
      setWishlistProducts((current) => current.filter((item) => String(item.id) !== String(product.id)));
      toast.info('Đã bỏ sản phẩm khỏi danh sách yêu thích.');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Không thể cập nhật danh sách yêu thích.');
    }
  };

  const handleChangePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    const errors: { current?: string; next?: string; confirm?: string } = {};
    if (!passwordForm.current) errors.current = 'Vui lòng nhập mật khẩu hiện tại.';
    if (!passwordForm.next) {
      errors.next = 'Vui lòng nhập mật khẩu mới.';
    } else if (passwordForm.next.length < 12) {
      errors.next = 'Mật khẩu mới cần có ít nhất 12 ký tự.';
    }
    if (!passwordForm.confirm) {
      errors.confirm = 'Vui lòng nhập lại mật khẩu mới.';
    } else if (passwordForm.next !== passwordForm.confirm) {
      errors.confirm = 'Mật khẩu xác nhận không khớp.';
    }
    setPasswordErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSavingPassword(true);
    try {
      await api.auth.changePassword(passwordForm.current, passwordForm.next);
      setPasswordForm({ current: '', next: '', confirm: '' });
      setSuccessMessage('Đổi mật khẩu thành công.');
      toast.success('Đã cập nhật mật khẩu mới.');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Không thể đổi mật khẩu.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = () => {
    void logout();
    navigate('/sign-in');
  };

  const navItems: { key: ProfileTab; label: string; icon: string }[] = [
    { key: 'info', label: 'Thông tin cá nhân', icon: 'bi-person' },
    { key: 'orders', label: 'Đơn hàng của tôi', icon: 'bi-box-seam' },
    { key: 'address', label: 'Địa chỉ giao hàng', icon: 'bi-geo-alt' },
    { key: 'vouchers', label: 'Voucher khả dụng', icon: 'bi-ticket-perforated' },
    { key: 'wishlist', label: 'Sản phẩm yêu thích', icon: 'bi-heart' },
    { key: 'password', label: 'Đổi mật khẩu', icon: 'bi-lock' },
  ];

  const statusConfig: Record<string, { label: string; badge: string; step: number }> = {
    pending: { label: 'Chờ xử lý', badge: 'warning', step: 1 },
    processing: { label: 'Đang chuẩn bị hàng', badge: 'info', step: 2 },
    shipped: { label: 'Đang vận chuyển', badge: 'primary', step: 3 },
    shipping: { label: 'Đang vận chuyển', badge: 'primary', step: 3 },
    delivered: { label: 'Giao thành công', badge: 'success', step: 4 },
    cancelled: { label: 'Đã hủy', badge: 'danger', step: 0 },
  };

  return (
    <Container className="py-4">
      <Row className="g-4">
        <Col xs={12} md={4} lg={3}>
          <Card className="sh-card-static border-0 p-3">
            <div className="d-flex align-items-center gap-3 p-2 border-bottom pb-3 mb-2">
              <div
                className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                style={{ width: 50, height: 50 }}
              >
                {user?.name?.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h6 className="fw-bold mb-0 text-truncate">{user?.name}</h6>
                <small className="text-muted text-truncate d-block">{user?.email}</small>
              </div>
            </div>
            <div className="d-flex flex-column gap-1" role="tablist" aria-label="Menu tài khoản">
              {navItems.map((item) => (
                <Button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={activeMenu === item.key}
                  variant={activeMenu === item.key ? 'primary' : 'light'}
                  size="sm"
                  onClick={() => {
                    setActiveMenu(item.key);
                    setSearchParams(item.key === 'info' ? {} : { tab: item.key });
                  }}
                  className={`text-start py-2 px-3 rounded-2 border-0 d-flex align-items-center gap-2 ${
                    activeMenu === item.key ? 'fw-semibold' : 'bg-transparent text-dark'
                  }`}
                >
                  <i className={`bi ${item.icon}`} aria-hidden="true"></i>
                  <span>{item.label}</span>
                </Button>
              ))}
              <hr className="my-2" />
              <Button
                variant="light"
                size="sm"
                type="button"
                onClick={handleLogout}
                className="text-start py-2 px-3 border-0 text-danger bg-transparent"
              >
                <i className="bi bi-box-arrow-right me-2" aria-hidden="true"></i>Đăng xuất
              </Button>
            </div>
          </Card>
        </Col>

        <Col xs={12} md={8} lg={9}>
          {errorMessage && (
            <div className="mb-3">
              <ErrorState
                message={errorMessage}
                onRetry={activeMenu !== 'info' && activeMenu !== 'password' ? () => void loadTabData() : undefined}
              />
            </div>
          )}
          {successMessage && (
            <Alert variant="success" role="status" className="py-2 small">
              {successMessage}
            </Alert>
          )}

          {activeMenu === 'info' && (
            <Card className="sh-card-static border-0 p-4">
              <h5 className="fw-bold mb-4 border-bottom pb-2">Hồ sơ của tôi</h5>
              <Form onSubmit={handleSaveProfile} noValidate>
                <Row className="g-3">
                  <Col md={6}>
                    <Form.Group controlId="profile-name">
                      <Form.Label className="small fw-semibold">Họ và tên <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="text"
                        autoComplete="name"
                        value={formData.name}
                        disabled={savingProfile}
                        isInvalid={Boolean(profileErrors.name)}
                        onChange={(event) => {
                          setFormData({ ...formData, name: event.target.value });
                          if (profileErrors.name) setProfileErrors((p) => ({ ...p, name: undefined }));
                        }}
                      />
                      <Form.Control.Feedback type="invalid">{profileErrors.name}</Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group controlId="profile-email">
                      <Form.Label className="small fw-semibold">Email</Form.Label>
                      <Form.Control type="email" className="bg-light" disabled value={user?.email || ''} />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group controlId="profile-phone">
                      <Form.Label className="small fw-semibold">Số điện thoại</Form.Label>
                      <Form.Control
                        type="tel"
                        autoComplete="tel"
                        value={formData.phone}
                        disabled={savingProfile}
                        isInvalid={Boolean(profileErrors.phone)}
                        onChange={(event) => {
                          setFormData({ ...formData, phone: event.target.value });
                          if (profileErrors.phone) setProfileErrors((p) => ({ ...p, phone: undefined }));
                        }}
                      />
                      <Form.Control.Feedback type="invalid">{profileErrors.phone}</Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                </Row>
                <Button variant="primary" className="mt-4" type="submit" disabled={savingProfile}>
                  {savingProfile ? 'Đang lưu...' : 'Lưu thay đổi'}
                </Button>
              </Form>
            </Card>
          )}

          {activeMenu === 'orders' && (
            <Card className="sh-card-static border-0 p-4">
              <h5 className="fw-bold mb-4 border-bottom pb-2">Đơn hàng của tôi</h5>
              {loading ? (
                <OrderListSkeleton count={3} />
              ) : orders.length > 0 ? (
                <div className="d-flex flex-column gap-3">
                  {orders.map((order) => {
                    const currentStatus = statusConfig[order.status] || { label: order.status, badge: 'secondary', step: 1 };
                    return (
                      <Card className="border p-3" key={order.id}>
                        <div className="d-flex flex-wrap justify-content-between align-items-center border-bottom pb-2 mb-2 gap-2">
                          <div>
                            <span className="text-muted small">Mã đơn:</span>{' '}
                            <strong className="text-primary">{order.id}</strong>{' '}
                            <span className="text-muted small ms-2">
                              ({new Date(order.createdAt).toLocaleDateString('vi-VN')})
                            </span>
                          </div>
                          <Badge bg={currentStatus.badge} className="px-2 py-1">
                            {currentStatus.label}
                          </Badge>
                        </div>

                        {order.status !== 'cancelled' && (
                          <div className="py-2 mb-2">
                            <ProgressBar
                              variant="success"
                              now={((currentStatus.step - 1) / 3) * 100}
                              style={{ height: '4px' }}
                              className="mx-3"
                            />
                            <div className="d-flex justify-content-between position-relative" style={{ marginTop: '-14px' }}>
                              {['Đặt hàng', 'Chuẩn bị', 'Đang giao', 'Đã nhận'].map((label, index) => {
                                const isCompleted = currentStatus.step >= index + 1;
                                return (
                                  <div key={label} className="text-center" style={{ width: '64px' }}>
                                    <div
                                      className={`rounded-circle mx-auto d-flex align-items-center justify-content-center ${
                                        isCompleted ? 'bg-success text-white' : 'bg-light text-muted border'
                                      }`}
                                      style={{ width: '24px', height: '24px', fontSize: '0.7rem' }}
                                    >
                                      {isCompleted ? '✓' : index + 1}
                                    </div>
                                    <span className="small text-muted d-block mt-1" style={{ fontSize: '0.72rem' }}>
                                      {label}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        <div className="d-flex flex-column gap-2 my-2">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="d-flex justify-content-between align-items-center small gap-2">
                              <div className="min-w-0">
                                <span className="fw-medium text-dark">{item.name}</span>
                                {item.color && <span className="text-muted ms-2">Màu: {item.color}</span>}
                                {item.storage && <span className="text-muted ms-1">({item.storage})</span>}
                                <span className="text-muted ms-2">x{item.quantity}</span>
                              </div>
                              <span className="fw-semibold text-danger flex-shrink-0">
                                {(item.price * item.quantity).toLocaleString('vi-VN')} ₫
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="d-flex flex-wrap justify-content-between align-items-center border-top pt-2 mt-1 gap-2">
                          <span className="small text-muted">
                            PTTT: <strong className="text-uppercase text-dark">{order.paymentMethod}</strong>
                          </span>
                          <div className="d-flex flex-wrap align-items-center gap-2">
                            <div>
                              <span className="small text-muted me-1">Tổng tiền:</span>
                              <strong className="text-danger fs-6">{order.total.toLocaleString('vi-VN')} ₫</strong>
                            </div>
                            <Button
                              variant="outline-secondary"
                              size="sm"
                              type="button"
                              onClick={() => setSelectedInvoiceOrder(order)}
                            >
                              <i className="bi bi-printer me-1" aria-hidden="true"></i> Hóa đơn
                            </Button>
                            {order.paymentMethod === 'vnpay' && order.paymentStatus !== 'paid' && order.status !== 'cancelled' && (
                              <Button variant="primary" size="sm" type="button" onClick={() => void handlePayVNPay(order)}>
                                <i className="bi bi-credit-card me-1" aria-hidden="true"></i> Thanh toán VNPay
                              </Button>
                            )}
                            {order.status === 'pending' && (
                              <Button
                                variant="outline-danger"
                                size="sm"
                                type="button"
                                onClick={() => setCancelTargetOrder(order)}
                              >
                                Hủy đơn
                              </Button>
                            )}
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <EmptyState
                  icon="bi-bag"
                  title="Bạn chưa có đơn hàng nào"
                  description="Hãy chọn cho mình sản phẩm yêu thích và đặt hàng ngay."
                  actionLabel="Khám phá sản phẩm"
                  actionTo="/products"
                />
              )}
            </Card>
          )}

          {activeMenu === 'address' && (
            <Card className="sh-card-static border-0 p-4">
              <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
                <h5 className="fw-bold mb-0">Sổ địa chỉ</h5>
                <Button
                  variant="outline-primary"
                  size="sm"
                  type="button"
                  onClick={() => setShowAddressForm((show) => !show)}
                >
                  {showAddressForm ? 'Đóng biểu mẫu' : '+ Thêm địa chỉ mới'}
                </Button>
              </div>

              {showAddressForm && (
                <Form onSubmit={handleAddAddress} className="mb-4 p-3 bg-light rounded-3 border" noValidate>
                  <Row className="g-3 mb-3">
                    <Col md={6}>
                      <Form.Group controlId="addr-recipient">
                        <Form.Label className="small fw-semibold">Tên người nhận <span className="text-danger">*</span></Form.Label>
                        <Form.Control
                          type="text"
                          autoComplete="name"
                          value={addressForm.recipientName}
                          disabled={savingAddress}
                          isInvalid={Boolean(addressErrors.recipientName)}
                          onChange={(event) => {
                            setAddressForm({ ...addressForm, recipientName: event.target.value });
                            if (addressErrors.recipientName) setAddressErrors((p) => ({ ...p, recipientName: undefined }));
                          }}
                        />
                        <Form.Control.Feedback type="invalid">{addressErrors.recipientName}</Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group controlId="addr-phone">
                        <Form.Label className="small fw-semibold">Số điện thoại <span className="text-danger">*</span></Form.Label>
                        <Form.Control
                          type="tel"
                          autoComplete="tel"
                          value={addressForm.phone}
                          disabled={savingAddress}
                          isInvalid={Boolean(addressErrors.phone)}
                          onChange={(event) => {
                            setAddressForm({ ...addressForm, phone: event.target.value });
                            if (addressErrors.phone) setAddressErrors((p) => ({ ...p, phone: undefined }));
                          }}
                        />
                        <Form.Control.Feedback type="invalid">{addressErrors.phone}</Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>

                  <AddressSelector
                    idPrefix="profile-addr"
                    value={{
                      city: addressForm.city,
                      district: addressForm.district,
                      ward: addressForm.ward,
                      addressLine: addressForm.addressLine,
                    }}
                    errors={addressErrors}
                    disabled={savingAddress}
                    onChange={(next) => {
                      setAddressForm((prev) => ({ ...prev, ...next }));
                      setAddressErrors((prev) => ({
                        ...prev,
                        city: next.city ? undefined : prev.city,
                        district: next.district ? undefined : prev.district,
                        ward: next.ward ? undefined : prev.ward,
                        addressLine: next.addressLine ? undefined : prev.addressLine,
                      }));
                    }}
                  />

                  <Form.Check
                    type="checkbox"
                    id="defaultAddress"
                    className="mt-3"
                    checked={addressForm.isDefault}
                    disabled={savingAddress}
                    label="Đặt làm địa chỉ mặc định"
                    onChange={(event) => setAddressForm({ ...addressForm, isDefault: event.target.checked })}
                  />
                  <div className="mt-3">
                    <Button variant="primary" size="sm" type="submit" disabled={savingAddress}>
                      {savingAddress ? 'Đang lưu...' : 'Lưu địa chỉ'}
                    </Button>
                  </div>
                </Form>
              )}

              {loading ? (
                <OrderListSkeleton count={2} />
              ) : addresses.length > 0 ? (
                addresses.map((address) => (
                  <Card className="p-3 mb-3 border" key={address.id}>
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <div>
                        <strong className="text-dark">
                          {address.recipientName} &middot; {address.phone}
                        </strong>
                        <p className="text-muted small mb-0 mt-1">
                          {address.addressLine}, {address.ward}, {address.district}, {address.city}
                        </p>
                      </div>
                      <div className="d-flex align-items-center gap-2 flex-shrink-0">
                        {address.isDefault ? (
                          <Badge bg="primary">Mặc định</Badge>
                        ) : (
                          <Button
                            variant="link"
                            size="sm"
                            className="p-0 text-decoration-none"
                            onClick={() => void handleSetDefaultAddress(address)}
                          >
                            Đặt mặc định
                          </Button>
                        )}
                        <Button
                          variant="link"
                          size="sm"
                          className="text-danger p-0 text-decoration-none"
                          onClick={() => void handleDeleteAddress(address.id)}
                        >
                          Xóa
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
                <EmptyState
                  icon="bi-geo-alt"
                  title="Chưa có địa chỉ giao hàng"
                  description="Thêm địa chỉ nhận hàng để thanh toán nhanh chóng hơn."
                  actionLabel="+ Thêm địa chỉ"
                  onAction={() => setShowAddressForm(true)}
                />
              )}
            </Card>
          )}

          {activeMenu === 'vouchers' && (
            <Card className="sh-card-static border-0 p-4">
              <h5 className="fw-bold mb-3 border-bottom pb-2">Voucher đang áp dụng</h5>
              {loading ? (
                <OrderListSkeleton count={2} />
              ) : coupons.length > 0 ? (
                <Row className="g-3">
                  {coupons.map((coupon) => (
                    <Col md={6} key={coupon.code}>
                      <Card className="p-3 bg-light border">
                        <strong className="text-primary fs-5">{coupon.code}</strong>
                        <span>
                          {coupon.discountType === 'percentage'
                            ? `Giảm ${coupon.discountValue}%`
                            : `Giảm ${coupon.discountValue.toLocaleString('vi-VN')} ₫`}
                        </span>
                        <small className="text-muted">Đơn tối thiểu {coupon.minOrderValue.toLocaleString('vi-VN')} ₫</small>
                      </Card>
                    </Col>
                  ))}
                </Row>
              ) : (
                <EmptyState
                  icon="bi-ticket-perforated"
                  title="Hiện chưa có voucher khả dụng"
                  description="Các mã giảm giá mới sẽ xuất hiện tại đây khi có chương trình khuyến mãi."
                />
              )}
            </Card>
          )}

          {activeMenu === 'wishlist' && (
            <Card className="sh-card-static border-0 p-4">
              <h5 className="fw-bold mb-3 border-bottom pb-2">Sản phẩm yêu thích</h5>
              {loading ? (
                <OrderListSkeleton count={2} />
              ) : wishlistProducts.length > 0 ? (
                <ListGroup>
                  {wishlistProducts.map((product) => (
                    <ListGroup.Item className="d-flex align-items-center gap-3" key={product.id}>
                      <img
                        src={product.thumbnail}
                        alt={product.name}
                        loading="lazy"
                        width={56}
                        height={56}
                        className="object-fit-contain rounded border p-1"
                      />
                      <Link className="flex-grow-1 text-decoration-none fw-semibold text-dark text-truncate" to={`/products/${product.id}`}>
                        {product.name}
                      </Link>
                      <span className="fw-bold text-danger flex-shrink-0">{product.price.toLocaleString('vi-VN')} ₫</span>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        type="button"
                        onClick={() => void handleRemoveWishlist(product)}
                      >
                        Bỏ thích
                      </Button>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              ) : (
                <EmptyState
                  icon="bi-heart"
                  title="Danh sách yêu thích đang trống"
                  description="Hãy bấm biểu tượng trái tim trên sản phẩm bạn quan tâm để lưu lại."
                  actionLabel="Khám phá sản phẩm"
                  actionTo="/products"
                />
              )}
            </Card>
          )}

          {activeMenu === 'password' && (
            <Card className="sh-card-static border-0 p-4" style={{ maxWidth: 520 }}>
              <h5 className="fw-bold mb-3 border-bottom pb-2">Đổi mật khẩu</h5>
              <Form onSubmit={handleChangePassword} noValidate>
                <Form.Group controlId="pwd-current" className="mb-3">
                  <Form.Label className="small fw-semibold">Mật khẩu hiện tại</Form.Label>
                  <Form.Control
                    type="password"
                    autoComplete="current-password"
                    value={passwordForm.current}
                    disabled={savingPassword}
                    isInvalid={Boolean(passwordErrors.current)}
                    onChange={(event) => {
                      setPasswordForm({ ...passwordForm, current: event.target.value });
                      if (passwordErrors.current) setPasswordErrors((p) => ({ ...p, current: undefined }));
                    }}
                  />
                  <Form.Control.Feedback type="invalid">{passwordErrors.current}</Form.Control.Feedback>
                </Form.Group>

                <Form.Group controlId="pwd-next" className="mb-3">
                  <Form.Label className="small fw-semibold">Mật khẩu mới</Form.Label>
                  <Form.Control
                    type="password"
                    autoComplete="new-password"
                    value={passwordForm.next}
                    disabled={savingPassword}
                    isInvalid={Boolean(passwordErrors.next)}
                    onChange={(event) => {
                      setPasswordForm({ ...passwordForm, next: event.target.value });
                      if (passwordErrors.next) setPasswordErrors((p) => ({ ...p, next: undefined }));
                    }}
                  />
                  <Form.Control.Feedback type="invalid">{passwordErrors.next}</Form.Control.Feedback>
                  <Form.Text className="text-muted">Tối thiểu 12 ký tự.</Form.Text>
                </Form.Group>

                <Form.Group controlId="pwd-confirm" className="mb-4">
                  <Form.Label className="small fw-semibold">Nhập lại mật khẩu mới</Form.Label>
                  <Form.Control
                    type="password"
                    autoComplete="new-password"
                    value={passwordForm.confirm}
                    disabled={savingPassword}
                    isInvalid={Boolean(passwordErrors.confirm)}
                    onChange={(event) => {
                      setPasswordForm({ ...passwordForm, confirm: event.target.value });
                      if (passwordErrors.confirm) setPasswordErrors((p) => ({ ...p, confirm: undefined }));
                    }}
                  />
                  <Form.Control.Feedback type="invalid">{passwordErrors.confirm}</Form.Control.Feedback>
                </Form.Group>

                <Button variant="primary" type="submit" disabled={savingPassword}>
                  {savingPassword ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
                </Button>
              </Form>
            </Card>
          )}
        </Col>
      </Row>

      <OrderInvoiceModal order={selectedInvoiceOrder} onClose={() => setSelectedInvoiceOrder(null)} />

      {/* Cancel Order Confirmation Modal */}
      <Modal show={Boolean(cancelTargetOrder)} onHide={() => !cancellingOrder && setCancelTargetOrder(null)} centered>
        <Modal.Header closeButton={!cancellingOrder}>
          <Modal.Title className="fs-6 fw-bold">Xác nhận hủy đơn hàng</Modal.Title>
        </Modal.Header>
        <Modal.Body className="small text-muted">
          Bạn có chắc muốn hủy đơn hàng <strong className="text-dark">{cancelTargetOrder?.id}</strong>? Hành động này sẽ hoàn lại tồn kho sản phẩm và không thể hoàn tác.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" size="sm" disabled={cancellingOrder} onClick={() => setCancelTargetOrder(null)}>
            Đóng
          </Button>
          <Button variant="danger" size="sm" disabled={cancellingOrder} onClick={() => void handleConfirmCancelOrder()}>
            {cancellingOrder ? 'Đang hủy...' : 'Xác nhận hủy đơn'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
