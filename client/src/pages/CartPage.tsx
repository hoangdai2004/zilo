import React from 'react';
import { Button, Card, Col, Container, Form, InputGroup, Row } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/useCartStore';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { CartSkeleton } from '../components/common/Skeletons';
import { EmptyState, ErrorState } from '../components/common/StateMessage';
import CouponInputBox from '../components/common/CouponInputBox';

export default function CartPage() {
  useDocumentTitle('Giỏ hàng');
  const navigate = useNavigate();
  const {
    items,
    error,
    isLoading,
    fetchCart,
    updateQuantity,
    removeFromCart,
    toggleSelectItem,
    toggleSelectAll,
    getSubtotal,
    getDiscount,
    getShippingFee,
    getTotal,
  } = useCartStore();

  const allSelected = items.length > 0 && items.every((i) => i.selected);
  const selectedCount = items.filter((i) => i.selected).length;

  if (isLoading && items.length === 0) {
    return (
      <Container className="py-4">
        <h3 className="fw-bold mb-4">Giỏ hàng</h3>
        <CartSkeleton />
      </Container>
    );
  }

  if (items.length === 0) {
    return (
      <Container className="py-5">
        {error && (
          <div className="mb-4">
            <ErrorState message={error} onRetry={() => void fetchCart()} />
          </div>
        )}
        <EmptyState
          icon="bi-cart-x"
          title="Giỏ hàng của bạn đang trống!"
          description="Hãy khám phá hàng ngàn sản phẩm chính hãng chất lượng cao tại Zilo ngay bây giờ."
          actionLabel="Mua sắm ngay"
          actionTo="/products"
        />
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <h3 className="fw-bold mb-4">
        Giỏ hàng <span className="fs-5 text-muted fw-normal">({items.length} sản phẩm)</span>
      </h3>

      {error && (
        <div className="mb-3">
          <ErrorState message={error} onRetry={() => void fetchCart()} />
        </div>
      )}

      <Row className="g-4">
        {/* Left Column: Cart Items */}
        <Col xs={12} lg={8}>
          <Card className="sh-card-static border-0 mb-3 p-3">
            <Form.Check
              type="checkbox"
              id="cart-select-all"
              checked={allSelected}
              onChange={(e) => toggleSelectAll(e.target.checked)}
              label={<span className="fw-semibold small">Chọn tất cả ({items.length} sản phẩm)</span>}
            />
          </Card>

          <div className="d-flex flex-column gap-3">
            {items.map((item) => (
              <Card key={item.id} className="sh-card-static border-0 p-3">
                <Row className="align-items-center g-3">
                  <Col xs="auto">
                    <Form.Check
                      type="checkbox"
                      id={`cart-item-${item.id}`}
                      aria-label={`Chọn sản phẩm ${item.name}`}
                      checked={item.selected}
                      onChange={() => toggleSelectItem(item.id)}
                    />
                  </Col>

                  <Col xs="auto">
                    <img
                      src={item.thumbnail}
                      alt={item.name}
                      loading="lazy"
                      className="rounded border"
                      style={{ width: '80px', height: '80px', objectFit: 'contain' }}
                    />
                  </Col>

                  <Col xs={12} sm className="min-w-0">
                    <h6 className="fw-bold mb-1 text-truncate">
                      <Link to={`/products/${item.productId}`} className="text-dark text-decoration-none">
                        {item.name}
                      </Link>
                    </h6>
                    <div className="small text-muted mb-2">
                      {item.color && <span className="me-2">Màu: {item.color}</span>}
                      {item.storage && <span>{item.storage}</span>}
                    </div>
                    <div className="fw-bold text-danger">
                      {item.price.toLocaleString('vi-VN')} ₫
                    </div>
                  </Col>

                  <Col xs="auto">
                    <InputGroup size="sm" style={{ width: '112px' }}>
                      <Button
                        variant="outline-secondary"
                        type="button"
                        aria-label={`Giảm số lượng ${item.name}`}
                        onClick={() => void updateQuantity(item.id, item.quantity - 1)}
                      >
                        -
                      </Button>
                      <Form.Control
                        type="text"
                        className="text-center bg-white"
                        value={item.quantity}
                        readOnly
                        aria-label={`Số lượng ${item.name}`}
                      />
                      <Button
                        variant="outline-secondary"
                        type="button"
                        aria-label={`Tăng số lượng ${item.name}`}
                        disabled={item.quantity >= item.stock}
                        onClick={() => void updateQuantity(item.id, item.quantity + 1)}
                      >
                        +
                      </Button>
                    </InputGroup>
                  </Col>

                  <Col xs="auto" className="text-end" style={{ minWidth: '120px' }}>
                    <div className="fw-bold text-dark fs-6">
                      {(item.price * item.quantity).toLocaleString('vi-VN')} ₫
                    </div>
                    <Button
                      variant="link"
                      size="sm"
                      type="button"
                      onClick={() => void removeFromCart(item.id)}
                      className="text-danger p-0 mt-1 text-decoration-none"
                      aria-label={`Xóa ${item.name} khỏi giỏ hàng`}
                    >
                      <i className="bi bi-trash" aria-hidden="true"></i> Xóa
                    </Button>
                  </Col>
                </Row>
              </Card>
            ))}
          </div>

          <div className="mt-3">
            <Link to="/products" className="text-primary text-decoration-none small fw-semibold">
              <i className="bi bi-arrow-left me-1" aria-hidden="true"></i> Tiếp tục mua sắm
            </Link>
          </div>
        </Col>

        {/* Right Column: Voucher & Summary */}
        <Col xs={12} lg={4}>
          <Card className="sh-card-static border-0 p-3 mb-3">
            <CouponInputBox idPrefix="cart-coupon" />
          </Card>

          <Card className="sh-card-static border-0 p-3">
            <h6 className="fw-bold border-bottom pb-2 mb-3">Tóm tắt đơn hàng</h6>

            <div className="d-flex justify-content-between mb-2 small text-muted">
              <span>Tạm tính ({selectedCount} sản phẩm)</span>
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

            <div className="border-top pt-3 d-flex justify-content-between align-items-center mb-3">
              <span className="fw-bold text-dark">Tổng cộng</span>
              <span className="fs-4 fw-bold text-danger">
                {getTotal().toLocaleString('vi-VN')} ₫
              </span>
            </div>

            <Button
              variant="primary"
              size="lg"
              type="button"
              onClick={() => navigate('/checkout')}
              disabled={selectedCount === 0}
              className="w-100 fw-bold shadow-sm"
            >
              Tiến hành thanh toán
            </Button>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
