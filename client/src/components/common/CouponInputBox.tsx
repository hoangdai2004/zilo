import React, { useState } from 'react';
import { Button, Form, InputGroup } from 'react-bootstrap';
import { useCartStore } from '../../store/useCartStore';

export default function CouponInputBox({ idPrefix = 'coupon' }: { idPrefix?: string }) {
  const { coupon, applyCoupon, removeCoupon } = useCartStore();
  const [couponCode, setCouponCode] = useState('');
  const [applying, setApplying] = useState(false);
  const [couponMsg, setCouponMsg] = useState<{ text: string; error: boolean } | null>(null);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = couponCode.trim();
    if (!trimmed) {
      setCouponMsg({ text: 'Vui lòng nhập mã giảm giá.', error: true });
      return;
    }
    setApplying(true);
    setCouponMsg(null);
    const res = await applyCoupon(trimmed);
    setCouponMsg({ text: res.message, error: !res.success });
    if (res.success) setCouponCode('');
    setApplying(false);
  };

  return (
    <div>
      <Form onSubmit={handleApplyCoupon} noValidate>
        <Form.Label htmlFor={`${idPrefix}-input`} className="fw-bold small mb-2">
          Mã giảm giá (Voucher)
        </Form.Label>
        <InputGroup className="mb-2">
          <Form.Control
            id={`${idPrefix}-input`}
            type="text"
            placeholder="Nhập: GIAM10, FREESHIP..."
            value={couponCode}
            disabled={applying}
            isInvalid={Boolean(couponMsg?.error)}
            onChange={(e) => {
              setCouponCode(e.target.value);
              if (couponMsg) setCouponMsg(null);
            }}
          />
          <Button variant="primary" type="submit" disabled={applying}>
            {applying ? 'Đang kiểm tra...' : 'Áp dụng'}
          </Button>
          {couponMsg?.error && (
            <Form.Control.Feedback type="invalid">{couponMsg.text}</Form.Control.Feedback>
          )}
        </InputGroup>
      </Form>

      {couponMsg && !couponMsg.error && (
        <div className="small text-success mb-2">{couponMsg.text}</div>
      )}

      {coupon && (
        <div className="bg-success-subtle text-success p-2 rounded-2 small d-flex justify-content-between align-items-center mt-2">
          <span>
            Mã <strong>{coupon.code}</strong> đang được áp dụng
          </span>
          <button
            type="button"
            onClick={removeCoupon}
            className="btn-close btn-close-sm"
            aria-label="Hủy mã giảm giá"
          />
        </div>
      )}
    </div>
  );
}
