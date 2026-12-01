import React, { useEffect, useState } from 'react';
import { Badge, Card, Carousel, Col, Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useProductStore } from '../store/useProductStore';
import ProductCard from '../components/ProductCard';
import { Banner } from '../types';
import { api } from '../services/api';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { BannerSkeleton, ProductGridSkeleton } from '../components/common/Skeletons';
import { EmptyState, ErrorState } from '../components/common/StateMessage';

export default function HomePage() {
  useDocumentTitle('Trang chủ');
  const { products, categories, setSelectedCategory, isLoading, error, fetchProducts } = useProductStore();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loadingBanners, setLoadingBanners] = useState(true);

  const featuredProducts = products.slice(0, 8);
  const discountedProducts = products.filter((p) => p.discountPercent && p.discountPercent > 0).slice(0, 4);

  useEffect(() => {
    let active = true;
    setLoadingBanners(true);
    api.banners.getAll()
      .then((data) => {
        if (active) setBanners(data);
      })
      .catch(() => {
        // Fallback hero banner will be displayed
      })
      .finally(() => {
        if (active) setLoadingBanners(false);
      });
    return () => { active = false; };
  }, []);

  const featureBadges = [
    { icon: 'bi-truck text-primary', title: 'Miễn phí vận chuyển', desc: 'Đơn hàng từ 500k' },
    { icon: 'bi-shield-check text-success', title: '100% Chính hãng', desc: 'Bảo hành 12-24 tháng' },
    { icon: 'bi-arrow-repeat text-warning', title: 'Đổi trả 30 ngày', desc: 'Thủ tục nhanh gọn' },
    { icon: 'bi-headset text-danger', title: 'Hỗ trợ 24/7', desc: 'Tư vấn tận tình' },
  ];

  return (
    <Container className="py-4">
      {error && (
        <div className="mb-4">
          <ErrorState message={error} onRetry={() => void fetchProducts()} />
        </div>
      )}

      {/* Top Hero Section: Category Sidebar + Dynamic Banner Slider */}
      <Row className="g-4 mb-4">
        <Col lg={3} className="d-none d-lg-block">
          <Card className="sh-card-static border-0 h-100 p-2">
            <div className="p-2 border-bottom fw-bold text-dark d-flex align-items-center gap-2">
              <i className="bi bi-list-ul text-primary fs-5" aria-hidden="true"></i>
              <span>Danh mục sản phẩm</span>
            </div>
            <div className="d-flex flex-column gap-1 mt-2">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/products?category=${cat.id}`}
                  onClick={() => setSelectedCategory(cat.id)}
                  className="cat-item"
                >
                  <i className={`bi ${cat.icon || 'bi-chevron-right'} text-primary`} aria-hidden="true"></i>
                  <span className="flex-grow-1 text-truncate">{cat.name}</span>
                  {cat.count ? <small className="text-muted">({cat.count})</small> : null}
                </Link>
              ))}
            </div>
          </Card>
        </Col>

        <Col xs={12} lg={9}>
          {loadingBanners ? (
            <BannerSkeleton />
          ) : banners.length > 0 ? (
            <Carousel
              interval={5000}
              pause="hover"
              className="rounded-4 overflow-hidden shadow-sm hero-banner"
            >
              {banners.map((banner) => (
                <Carousel.Item key={banner.id}>
                  <div
                    className="p-4 p-md-5 text-white d-flex flex-column justify-content-center hero-banner"
                    style={{
                      background: banner.imageUrl
                        ? `linear-gradient(rgba(30, 27, 75, 0.72), rgba(30, 27, 75, 0.72)), url(${banner.imageUrl}) center/cover no-repeat`
                        : 'linear-gradient(135deg, #6d28d9 0%, #2e1065 100%)',
                    }}
                  >
                    <div style={{ maxWidth: '580px' }}>
                      <Badge bg="warning" text="white" pill className="px-3 py-2 fw-bold mb-3">
                        Ưu đãi nổi bật
                      </Badge>
                      <h1 className="fw-bolder display-6 mb-3 text-white">
                        {banner.title}
                      </h1>
                      {banner.description && (
                        <p className="fs-6 opacity-90 mb-4 text-white">
                          {banner.description}
                        </p>
                      )}
                      <Link
                        to={banner.linkUrl || '/products'}
                        className="btn btn-light btn-lg text-primary fw-bold px-4 py-2 rounded-pill shadow"
                      >
                        Khám phá ngay <i className="bi bi-arrow-right ms-1" aria-hidden="true"></i>
                      </Link>
                    </div>
                  </div>
                </Carousel.Item>
              ))}
            </Carousel>
          ) : (
            <div
              className="hero-banner p-4 p-md-5 rounded-4 text-white d-flex flex-column justify-content-center shadow-sm"
              style={{ background: 'linear-gradient(135deg, #6d28d9 0%, #2e1065 100%)' }}
            >
              <div style={{ maxWidth: '580px' }}>
                <Badge bg="warning" text="white" pill className="px-3 py-2 fw-bold mb-3">
                  Ưu đãi nổi bật
                </Badge>
                <h1 className="fw-bolder display-6 mb-3 text-white">
                  Sản phẩm chất lượng - Giá tốt mỗi ngày
                </h1>
                <p className="fs-6 opacity-90 mb-4 text-white">
                  Mua sắm thông minh - Cuộc sống tiện nghi với hàng ngàn ưu đãi chính hãng lên đến 50%.
                </p>
                <Link to="/products" className="btn btn-light btn-lg text-primary fw-bold px-4 py-2 rounded-pill shadow">
                  Khám phá ngay <i className="bi bi-arrow-right ms-1" aria-hidden="true"></i>
                </Link>
              </div>
            </div>
          )}

          {/* Feature Highlights */}
          <Row className="g-2 mt-2">
            {featureBadges.map((badge) => (
              <Col xs={6} md={3} key={badge.title}>
                <Card className="sh-card-static border-0 p-3 h-100 d-flex flex-row align-items-center gap-3">
                  <i className={`bi ${badge.icon} fs-3 flex-shrink-0`} aria-hidden="true"></i>
                  <div>
                    <div className="fw-bold small text-dark">{badge.title}</div>
                    <small className="text-muted" style={{ fontSize: '0.75rem' }}>{badge.desc}</small>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </Col>
      </Row>

      {/* Mobile Highlighted Categories */}
      {categories.length > 0 && (
        <section className="d-lg-none mb-4">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h5 className="fw-bold mb-0">Danh mục</h5>
            <Link to="/products" className="small text-primary text-decoration-none fw-semibold">Tất cả</Link>
          </div>
          <div className="d-flex gap-2 overflow-auto pb-2">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.id}`}
                className="btn btn-outline-primary btn-sm rounded-pill text-nowrap flex-shrink-0"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Discounted Products Section */}
      {!isLoading && discountedProducts.length > 0 && (
        <section className="mb-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h3 className="fw-bold mb-0 text-dark d-flex align-items-center gap-2">
                <i className="bi bi-lightning-charge-fill text-warning" aria-hidden="true"></i>
                <span>Ưu đãi giảm giá</span>
              </h3>
              <small className="text-muted">Sản phẩm đang có mức giảm giá hấp dẫn nhất</small>
            </div>
            <Link to="/products" className="btn btn-outline-primary btn-sm px-3 rounded-pill">
              Xem thêm <i className="bi bi-chevron-right ms-1" aria-hidden="true"></i>
            </Link>
          </div>
          <Row xs={2} md={3} lg={4} className="g-3">
            {discountedProducts.map((product) => (
              <Col key={product.id}>
                <ProductCard product={product} />
              </Col>
            ))}
          </Row>
        </section>
      )}

      {/* Featured / New Products Section */}
      <section className="mb-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 className="fw-bold mb-0 text-dark">Sản phẩm nổi bật</h3>
            <small className="text-muted">Các sản phẩm mới nhất và được ưa chuộng tại Zilo</small>
          </div>
          <Link to="/products" className="btn btn-outline-primary btn-sm px-3 rounded-pill">
            Xem tất cả <i className="bi bi-chevron-right ms-1" aria-hidden="true"></i>
          </Link>
        </div>

        {isLoading && products.length === 0 ? (
          <ProductGridSkeleton count={8} />
        ) : featuredProducts.length === 0 ? (
          <EmptyState
            icon="bi-box-seam"
            title="Chưa có sản phẩm nào"
            description="Cửa hàng đang cập nhật thêm sản phẩm mới. Vui lòng quay lại sau."
          />
        ) : (
          <Row xs={2} md={3} lg={4} className="g-3">
            {featuredProducts.map((product) => (
              <Col key={product.id}>
                <ProductCard product={product} />
              </Col>
            ))}
          </Row>
        )}
      </section>
    </Container>
  );
}
