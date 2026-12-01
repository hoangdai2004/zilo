import React from 'react';
import { Badge, Col, Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useProductStore } from '../store/useProductStore';

export default function Footer() {
  const { categories, products } = useProductStore();
  const currentYear = new Date().getFullYear();

  const highlights = [
    { icon: 'bi-truck', bg: 'bg-primary-subtle text-primary', title: 'Miễn phí vận chuyển', desc: 'Cho đơn từ 500.000đ' },
    { icon: 'bi-arrow-repeat', bg: 'bg-success-subtle text-success', title: 'Đổi trả trong 7 ngày', desc: 'Nếu có lỗi từ NSX' },
    { icon: 'bi-shield-check', bg: 'bg-warning-subtle text-warning', title: 'Thanh toán an toàn', desc: 'COD, VNPay, MoMo' },
    { icon: 'bi-headset', bg: 'bg-info-subtle text-info', title: 'Hỗ trợ 24/7', desc: 'Luôn sẵn sàng phục vụ' },
  ];

  return (
    <footer className="bg-white border-top mt-5">
      <div className="border-bottom py-4 bg-light">
        <Container>
          <Row className="g-4">
            {highlights.map((item) => (
              <Col xs={6} md={3} key={item.title} className="d-flex align-items-center gap-3">
                <div
                  className={`${item.bg} p-3 rounded-circle fs-3 d-flex align-items-center justify-content-center flex-shrink-0`}
                  style={{ width: '56px', height: '56px' }}
                >
                  <i className={`bi ${item.icon}`} aria-hidden="true"></i>
                </div>
                <div>
                  <h6 className="mb-1 fw-bold text-dark">{item.title}</h6>
                  <small className="text-muted">{item.desc}</small>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </div>

      <Container className="py-5">
        <Row className="g-4">
          <Col xs={12} md={4}>
            <Link to="/" className="d-inline-block text-decoration-none mb-3" aria-label="Trang chủ Zilo">
              <img
                src="/logo.png"
                alt="Zilo Logo"
                loading="lazy"
                style={{ height: '42px', width: 'auto', objectFit: 'contain' }}
              />
            </Link>
            <p className="text-muted small pe-md-4">
              Zilo - Nền tảng thương mại điện tử hàng đầu cung cấp thiết bị công nghệ chính hãng, chất lượng cao với mức giá tốt nhất mỗi ngày.
            </p>
            {products.length > 0 && (
              <p className="text-muted small mb-3">
                <i className="bi bi-box-seam text-primary me-1" aria-hidden="true"></i>
                Hơn <strong className="text-dark">{products.length.toLocaleString('vi-VN')}</strong> sản phẩm chính hãng đang bán
              </p>
            )}
            <div className="d-flex gap-3 fs-5 text-muted">
              <Link to="/help" className="text-primary" aria-label="Trung tâm trợ giúp"><i className="bi bi-question-circle"></i></Link>
              <Link to="/products" className="text-secondary" aria-label="Sản phẩm"><i className="bi bi-bag"></i></Link>
            </div>
          </Col>

          <Col xs={6} md={3}>
            <h6 className="fw-bold mb-3">Danh mục sản phẩm</h6>
            {categories.length > 0 ? (
              <ul className="list-unstyled small text-muted d-flex flex-column gap-2">
                {categories.slice(0, 6).map((cat) => (
                  <li key={cat.id}>
                    <Link
                      to={`/products?category=${cat.id}`}
                      className="text-muted text-decoration-none d-flex align-items-center gap-1"
                    >
                      <i className="bi bi-chevron-right text-primary" style={{ fontSize: '0.7rem' }} aria-hidden="true"></i>
                      <span>{cat.name}</span>
                      {cat.count ? <span className="opacity-50">({cat.count})</span> : null}
                    </Link>
                  </li>
                ))}
                {categories.length > 6 && (
                  <li>
                    <Link to="/products" className="text-primary text-decoration-none small fw-semibold">
                      Xem tất cả <i className="bi bi-arrow-right" aria-hidden="true"></i>
                    </Link>
                  </li>
                )}
              </ul>
            ) : (
              <ul className="list-unstyled small text-muted d-flex flex-column gap-2">
                <li><Link to="/products" className="text-muted text-decoration-none">Tất cả sản phẩm</Link></li>
              </ul>
            )}
          </Col>

          <Col xs={6} md={2}>
            <h6 className="fw-bold mb-3">Hỗ trợ khách hàng</h6>
            <ul className="list-unstyled small text-muted d-flex flex-column gap-2">
              <li><Link to="/about" className="text-muted text-decoration-none">Giới thiệu</Link></li>
              <li><Link to="/help" className="text-muted text-decoration-none">Trung tâm trợ giúp</Link></li>
              <li><Link to="/buying-guide" className="text-muted text-decoration-none">Hướng dẫn mua hàng</Link></li>
              <li><Link to="/shipping" className="text-muted text-decoration-none">Chính sách vận chuyển</Link></li>
              <li><Link to="/returns" className="text-muted text-decoration-none">Chính sách đổi trả</Link></li>
            </ul>
          </Col>

          <Col xs={12} md={3}>
            <h6 className="fw-bold mb-3">Phương thức thanh toán</h6>
            <div className="d-flex flex-wrap gap-2 mb-3">
              <Badge bg="light" text="dark" className="border p-2 fw-normal">COD (Tiền mặt)</Badge>
              <Badge bg="light" text="dark" className="border p-2 fw-normal">VNPay</Badge>
              <Badge bg="light" text="dark" className="border p-2 fw-normal">MoMo</Badge>
              <Badge bg="light" text="dark" className="border p-2 fw-normal">Visa / Master</Badge>
            </div>
            <h6 className="fw-bold mb-2">Hotline hỗ trợ</h6>
            <a href="tel:19006868" className="text-primary fw-bold fs-5 text-decoration-none">1900 6868</a>
            <p className="text-muted small mb-0">8h00 - 21h00 (Hàng ngày)</p>
          </Col>
        </Row>
      </Container>

      <div className="bg-light py-3 border-top text-center text-muted small">
        © {currentYear} Zilo E-Commerce. {categories.length > 0 && `Đang có ${categories.length} danh mục & ${products.length} sản phẩm.`}
      </div>
    </footer>
  );
}
