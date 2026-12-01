import React from 'react';
import { Badge, Button, Col, Modal, Row, Table } from 'react-bootstrap';
import { Order } from '../types';

interface OrderInvoiceModalProps {
  order: Order | null;
  onClose: () => void;
}

const getStatusLabel = (status: Order['status']) => {
  switch (status) {
    case 'pending': return 'Chờ xử lý';
    case 'processing': return 'Đang chuẩn bị hàng';
    case 'shipped': return 'Đang vận chuyển';
    case 'delivered': return 'Giao thành công';
    case 'cancelled': return 'Đã hủy';
    default: return status;
  }
};

export default function OrderInvoiceModal({ order, onClose }: OrderInvoiceModalProps) {
  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal show={Boolean(order)} onHide={onClose} size="lg" centered scrollable>
      <Modal.Header closeButton className="border-bottom py-3 no-print bg-light">
        <Modal.Title className="fw-bold d-flex align-items-center gap-2 fs-5">
          <i className="bi bi-receipt text-primary" aria-hidden="true"></i>
          <span>Chi tiết &amp; Hóa đơn đơn hàng #{order.id}</span>
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="p-4 p-md-5" id="print-invoice-area">
        {/* Header Invoice */}
        <div className="d-flex flex-wrap justify-content-between align-items-start border-bottom pb-4 mb-4 gap-3">
          <div>
            <div className="mb-2">
              <img
                src="/logo.png"
                alt="Zilo Store"
                style={{ height: '42px', width: 'auto', objectFit: 'contain' }}
              />
            </div>
            <p className="text-muted small mb-0">Hệ thống phân phối thiết bị công nghệ chính hãng</p>
            <p className="text-muted small mb-0">Hotline: 1900 6868 | Email: support@zilo.vn</p>
          </div>
          <div className="text-sm-end">
            <h4 className="fw-bolder text-uppercase mb-1 text-dark">HÓA ĐƠN BÁN HÀNG</h4>
            <div className="text-muted small">
              Mã đơn: <strong className="text-primary font-monospace">{order.id}</strong>
            </div>
            <div className="text-muted small">
              Ngày đặt: {new Date(order.createdAt).toLocaleString('vi-VN')}
            </div>
            <div className="mt-1">
              <Badge bg="light" text="primary" className="border border-primary-subtle px-2 py-1">
                {getStatusLabel(order.status)}
              </Badge>
            </div>
          </div>
        </div>

        {/* Customer & Shipping Info */}
        <Row className="g-3 mb-4 bg-light p-3 rounded-3 mx-0">
          <Col sm={6}>
            <div className="text-uppercase small fw-bold text-muted mb-1">Khách hàng nhận:</div>
            <div className="fw-bold text-dark">{order.customerName}</div>
            <div className="text-muted small">Số điện thoại: <strong>{order.customerPhone}</strong></div>
            {order.customerEmail && <div className="text-muted small">Email: {order.customerEmail}</div>}
          </Col>
          <Col sm={6}>
            <div className="text-uppercase small fw-bold text-muted mb-1">Thông tin giao hàng:</div>
            <div className="small text-dark mb-1">Địa chỉ: {order.shippingAddress}</div>
            <div className="small text-muted">
              Phương thức thanh toán:{' '}
              <Badge bg="white" text="dark" className="border text-uppercase">
                {order.paymentMethod === 'vnpay' ? 'VNPay Sandbox' : order.paymentMethod === 'momo' ? 'Ví MoMo' : 'COD (Khi nhận hàng)'}
              </Badge>
            </div>
            <div className="small text-muted mt-1">
              Trạng thái thanh toán:{' '}
              <Badge bg={order.paymentStatus === 'paid' ? 'success' : 'warning'}>
                {order.paymentStatus === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
              </Badge>
            </div>
          </Col>
        </Row>

        {/* Items Table */}
        <div className="table-responsive mb-4">
          <Table bordered striped className="align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th scope="col" style={{ width: '50px' }} className="text-center">STT</th>
                <th scope="col">Sản phẩm</th>
                <th scope="col" className="text-center" style={{ width: '90px' }}>SL</th>
                <th scope="col" className="text-end" style={{ width: '130px' }}>Đơn giá</th>
                <th scope="col" className="text-end" style={{ width: '140px' }}>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, index) => (
                <tr key={index}>
                  <td className="text-center text-muted small">{index + 1}</td>
                  <td>
                    <div className="fw-semibold text-dark">{item.name}</div>
                    {(item.color || item.storage) && (
                      <small className="text-muted">
                        Phân loại: {[item.color, item.storage].filter(Boolean).join(' / ')}
                      </small>
                    )}
                  </td>
                  <td className="text-center fw-bold">{item.quantity}</td>
                  <td className="text-end text-muted">{item.price.toLocaleString('vi-VN')} ₫</td>
                  <td className="text-end fw-bold text-dark">
                    {(item.price * item.quantity).toLocaleString('vi-VN')} ₫
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>

        {/* Calculation Summary */}
        <Row className="justify-content-end mb-4">
          <Col md={6} lg={5}>
            <div className="d-flex justify-content-between py-1 border-bottom small">
              <span className="text-muted">Tạm tính tiền hàng:</span>
              <span className="fw-semibold">{order.subtotal.toLocaleString('vi-VN')} ₫</span>
            </div>
            {order.discount > 0 && (
              <div className="d-flex justify-content-between py-1 border-bottom small text-success">
                <span>Giảm giá khuyến mãi:</span>
                <span>-{order.discount.toLocaleString('vi-VN')} ₫</span>
              </div>
            )}
            <div className="d-flex justify-content-between py-1 border-bottom small">
              <span className="text-muted">Phí giao hàng:</span>
              <span>{order.shippingFee && order.shippingFee > 0 ? `${order.shippingFee.toLocaleString('vi-VN')} ₫` : 'Miễn phí'}</span>
            </div>
            <div className="d-flex justify-content-between py-2 mt-1">
              <span className="fw-bold fs-6 text-dark">Tổng cộng thanh toán:</span>
              <span className="fw-bolder fs-5 text-danger">{order.total.toLocaleString('vi-VN')} ₫</span>
            </div>
          </Col>
        </Row>

        {/* Footer Note */}
        <div className="border-top pt-3 text-center text-muted small">
          <p className="mb-1 fw-semibold text-dark">Cảm ơn quý khách đã mua sắm tại Zilo Store!</p>
          <p className="mb-0" style={{ fontSize: '0.75rem' }}>
            Quý khách vui lòng kiểm tra kỹ hàng hóa trước khi nhận. Đổi trả miễn phí trong 30 ngày nếu có lỗi từ nhà sản xuất.
          </p>
        </div>
      </Modal.Body>

      <Modal.Footer className="no-print bg-light">
        <Button variant="secondary" onClick={onClose}>
          Đóng
        </Button>
        <Button variant="primary" onClick={handlePrint}>
          <i className="bi bi-printer me-1" aria-hidden="true"></i> In hóa đơn
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
