import React from 'react';
import { Button, Offcanvas } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/useCartStore';

interface MiniCartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MiniCartDrawer({ isOpen, onClose }: MiniCartDrawerProps) {
  const navigate = useNavigate();
  const { items, updateQuantity, removeFromCart, getSubtotal } = useCartStore();

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = getSubtotal();

  const handleNavigate = (path: string) => {
    onClose();
    navigate(path);
  };

  return (
    <Offcanvas show={isOpen} onHide={onClose} placement="end" aria-labelledby="miniCartLabel">
      <Offcanvas.Header closeButton className="border-bottom py-3">
        <Offcanvas.Title id="miniCartLabel" className="fw-bold d-flex align-items-center gap-2 fs-5">
          <i className="bi bi-bag-check text-primary fs-4" aria-hidden="true"></i>
          <span>Giỏ hàng ({totalCount})</span>
        </Offcanvas.Title>
      </Offcanvas.Header>

      <Offcanvas.Body className="d-flex flex-column p-3">
        {items.length === 0 ? (
          <div className="text-center my-auto py-5">
            <i className="bi bi-cart-x text-muted display-3 mb-3 d-block" aria-hidden="true"></i>
            <p className="text-muted fw-semibold mb-3">Giỏ hàng của bạn đang trống</p>
            <Button
              variant="primary"
              className="px-4 rounded-pill"
              onClick={() => handleNavigate('/products')}
            >
              Khám phá sản phẩm
            </Button>
          </div>
        ) : (
          <div className="flex-grow-1 overflow-auto pe-1">
            {items.map((item) => (
              <div key={item.id} className="d-flex gap-3 py-3 border-bottom align-items-center">
                <img
                  src={item.thumbnail || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=120'}
                  alt={item.name}
                  loading="lazy"
                  className="rounded-3 border object-fit-cover flex-shrink-0"
                  style={{ width: '64px', height: '64px' }}
                />
                <div className="flex-grow-1 min-w-0">
                  <Link
                    to={`/products/${item.productId}`}
                    onClick={onClose}
                    className="text-dark fw-semibold text-decoration-none text-truncate d-block mb-1 small"
                    title={item.name}
                  >
                    {item.name}
                  </Link>
                  {(item.color || item.storage) && (
                    <div className="small text-muted mb-1" style={{ fontSize: '0.75rem' }}>
                      {[item.color, item.storage].filter(Boolean).join(' - ')}
                    </div>
                  )}
                  <div className="d-flex align-items-center justify-content-between mt-1">
                    <div className="d-flex align-items-center border rounded">
                      <Button
                        variant="light"
                        size="sm"
                        className="px-2 py-0 border-0"
                        aria-label={`Giảm số lượng ${item.name}`}
                        onClick={() => void updateQuantity(item.id, item.quantity - 1)}
                      >
                        -
                      </Button>
                      <span className="px-2 small fw-bold">{item.quantity}</span>
                      <Button
                        variant="light"
                        size="sm"
                        className="px-2 py-0 border-0"
                        aria-label={`Tăng số lượng ${item.name}`}
                        disabled={item.quantity >= item.stock}
                        onClick={() => void updateQuantity(item.id, item.quantity + 1)}
                      >
                        +
                      </Button>
                    </div>
                    <span className="fw-bold text-primary small">
                      {(item.price * item.quantity).toLocaleString('vi-VN')} ₫
                    </span>
                  </div>
                </div>
                <Button
                  variant="link"
                  className="text-danger p-0 ms-1"
                  aria-label={`Xóa ${item.name} khỏi giỏ hàng`}
                  onClick={() => void removeFromCart(item.id)}
                >
                  <i className="bi bi-trash3 fs-6" aria-hidden="true"></i>
                </Button>
              </div>
            ))}
          </div>
        )}
      </Offcanvas.Body>

      {items.length > 0 && (
        <div className="border-top p-3 bg-light">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <span className="text-muted small">Tạm tính:</span>
            <span className="fs-5 fw-bold text-danger">{subtotal.toLocaleString('vi-VN')} ₫</span>
          </div>
          <div className="d-grid gap-2">
            <Button variant="primary" className="py-2 fw-semibold" onClick={() => handleNavigate('/checkout')}>
              <i className="bi bi-credit-card me-2" aria-hidden="true"></i> Tiến hành thanh toán
            </Button>
            <Button variant="outline-secondary" className="py-2" onClick={() => handleNavigate('/cart')}>
              Xem giỏ hàng đầy đủ
            </Button>
          </div>
        </div>
      )}
    </Offcanvas>
  );
}
