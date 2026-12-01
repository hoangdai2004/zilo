import React, { useEffect, useRef, useState } from 'react';
import { Badge, Button, Col, Container, Dropdown, Form, InputGroup, Nav, Row } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { useProductStore } from '../store/useProductStore';
import { Product } from '../types';
import MiniCartDrawer from './MiniCartDrawer';

export default function Header() {
  const navigate = useNavigate();
  const { items } = useCartStore();
  const { user, isAuthenticated, isInitialized, logout } = useAuthStore();
  const { categories, wishlist, searchQuery, setSearchQuery, products } = useProductStore();

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [isMiniCartOpen, setIsMiniCartOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const totalCartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const query = localSearch.trim().toLowerCase();
    if (query.length < 2) {
      setSearchResults([]);
      setShowSearchDropdown(false);
      return;
    }

    const timer = setTimeout(() => {
      const filtered = products
        .filter((p) =>
          p.name.toLowerCase().includes(query) ||
          p.categoryName?.toLowerCase().includes(query) ||
          p.brandName?.toLowerCase().includes(query)
        )
        .slice(0, 5);

      setSearchResults(filtered);
      setShowSearchDropdown(true);
    }, 250);

    return () => clearTimeout(timer);
  }, [localSearch, products]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target as Node)) {
        setShowSearchDropdown(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowSearchDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSearchDropdown(false);
    setSearchQuery(localSearch);
    navigate(`/products?search=${encodeURIComponent(localSearch)}`);
  };

  const handleSelectProduct = (productId: string | number) => {
    setShowSearchDropdown(false);
    navigate(`/products/${productId}`);
  };

  return (
    <>
      <header className="bg-white border-bottom sticky-top shadow-sm" style={{ zIndex: 1040 }}>
        <Container className="py-3">
          <Row className="align-items-center g-2">
            {/* Logo */}
            <Col xs={6} md={3} lg={2}>
              <Link to="/" className="d-inline-flex align-items-center text-decoration-none" aria-label="Trang chủ Zilo">
                <img
                  src="/logo.png"
                  alt="Zilo Logo"
                  style={{ height: '48px', width: 'auto', objectFit: 'contain' }}
                />
              </Link>
            </Col>

            {/* Search Bar with Live Suggestions */}
            <Col xs={12} md={6} lg={6} className="order-3 order-md-2 position-relative" ref={searchBoxRef}>
              <Form onSubmit={handleSearchSubmit} role="search">
                <InputGroup>
                  <Form.Control
                    type="search"
                    size="lg"
                    className="border-primary shadow-none fs-6"
                    placeholder="Tìm kiếm sản phẩm, thương hiệu..."
                    aria-label="Tìm kiếm sản phẩm"
                    value={localSearch}
                    onChange={(e) => setLocalSearch(e.target.value)}
                    onFocus={() => {
                      if (localSearch.trim().length >= 2) setShowSearchDropdown(true);
                    }}
                  />
                  <Button variant="primary" className="px-4" type="submit" aria-label="Tìm kiếm">
                    <i className="bi bi-search" aria-hidden="true"></i>
                  </Button>
                </InputGroup>
              </Form>

              {showSearchDropdown && (
                <div
                  className="position-absolute start-0 end-0 bg-white border rounded-3 shadow-lg p-2 mt-1 mx-2"
                  style={{ zIndex: 1060, top: '100%', maxHeight: '420px', overflowY: 'auto' }}
                  role="listbox"
                  aria-label="Gợi ý tìm kiếm"
                >
                  {searchResults.length > 0 ? (
                    <div>
                      <div className="small text-muted px-2 py-1 fw-bold text-uppercase" style={{ fontSize: '0.72rem' }}>
                        Gợi ý sản phẩm ({searchResults.length})
                      </div>
                      {searchResults.map((product) => (
                        <button
                          key={product.id}
                          type="button"
                          role="option"
                          className="w-100 btn btn-link text-start d-flex align-items-center gap-3 p-2 rounded-2 hover-bg-light text-decoration-none border-0"
                          onClick={() => handleSelectProduct(product.id)}
                        >
                          <img
                            src={product.thumbnail || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=80'}
                            alt={product.name}
                            loading="lazy"
                            className="rounded-2 border object-fit-cover flex-shrink-0"
                            style={{ width: '48px', height: '48px' }}
                          />
                          <div className="flex-grow-1 min-w-0">
                            <div className="fw-semibold text-dark text-truncate small">{product.name}</div>
                            <div className="d-flex align-items-center gap-2">
                              <span className="text-danger fw-bold small">
                                {product.price.toLocaleString('vi-VN')} ₫
                              </span>
                              {product.originalPrice && product.originalPrice > product.price && (
                                <span className="text-muted text-decoration-line-through" style={{ fontSize: '0.75rem' }}>
                                  {product.originalPrice.toLocaleString('vi-VN')} ₫
                                </span>
                              )}
                              {product.categoryName && (
                                <Badge bg="light" text="secondary" className="border small ms-auto" style={{ fontSize: '0.7rem' }}>
                                  {product.categoryName}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </button>
                      ))}
                      <div className="border-top pt-2 mt-1 text-center">
                        <Button
                          variant="link"
                          size="sm"
                          className="text-primary text-decoration-none fw-semibold"
                          onClick={handleSearchSubmit}
                        >
                          Xem tất cả kết quả cho &quot;{localSearch}&quot; →
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 text-center text-muted small">
                      <i className="bi bi-search me-1" aria-hidden="true"></i> Không tìm thấy sản phẩm nào khớp với &quot;<strong>{localSearch}</strong>&quot;
                    </div>
                  )}
                </div>
              )}
            </Col>

            {/* User & Actions */}
            <Col xs={6} md={3} lg={4} className="order-2 order-md-3 d-flex align-items-center justify-content-end gap-2 gap-sm-3">
              <Link
                to="/profile?tab=wishlist"
                className="btn btn-light bg-transparent border-0 text-dark position-relative p-2"
                aria-label={`Danh sách yêu thích (${wishlist.length} sản phẩm)`}
              >
                <i className="bi bi-heart fs-4 text-muted" aria-hidden="true"></i>
                {wishlist.length > 0 && (
                  <Badge pill bg="danger" className="position-absolute top-0 start-100 translate-middle">
                    {wishlist.length}
                  </Badge>
                )}
              </Link>

              <Button
                variant="light"
                type="button"
                className="bg-transparent text-dark position-relative p-2 border-0 shadow-none"
                aria-label={`Mở giỏ hàng (${totalCartCount} sản phẩm)`}
                onClick={() => setIsMiniCartOpen(true)}
              >
                <i className="bi bi-cart3 fs-4 text-primary" aria-hidden="true"></i>
                {totalCartCount > 0 && (
                  <Badge pill bg="danger" className="position-absolute top-0 start-100 translate-middle">
                    {totalCartCount}
                  </Badge>
                )}
              </Button>

              {!isInitialized ? (
                <span className="text-muted small" role="status">Đang kiểm tra...</span>
              ) : isAuthenticated && user ? (
                <Dropdown align="end">
                  <Dropdown.Toggle variant="light" id="user-menu-dropdown" className="d-flex align-items-center gap-2 border">
                    <img
                      src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                      alt={user.name}
                      className="rounded-circle"
                      style={{ width: '30px', height: '30px', objectFit: 'cover' }}
                    />
                    <span className="d-none d-lg-inline fw-semibold text-truncate" style={{ maxWidth: '120px' }}>
                      {user.name}
                    </span>
                  </Dropdown.Toggle>

                  <Dropdown.Menu className="shadow border-0">
                    <Dropdown.Item as={Link} to="/profile" className="py-2">
                      <i className="bi bi-person me-2" aria-hidden="true"></i> Tài khoản cá nhân
                    </Dropdown.Item>
                    <Dropdown.Item as={Link} to="/cart" className="py-2">
                      <i className="bi bi-bag me-2" aria-hidden="true"></i> Giỏ hàng ({totalCartCount})
                    </Dropdown.Item>
                    {user.role === 'admin' && (
                      <Dropdown.Item as={Link} to="/admin" className="py-2 text-primary fw-semibold">
                        <i className="bi bi-shield-lock me-2" aria-hidden="true"></i> Quản trị Admin
                      </Dropdown.Item>
                    )}
                    <Dropdown.Divider />
                    <Dropdown.Item as="button" className="py-2 text-danger" onClick={() => void logout()}>
                      <i className="bi bi-box-arrow-right me-2" aria-hidden="true"></i> Đăng xuất
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown>
              ) : (
                <div className="d-flex gap-2">
                  <Link to="/sign-in" className="btn btn-outline-primary btn-sm px-3">
                    Đăng nhập
                  </Link>
                  <Link to="/sign-up" className="btn btn-primary btn-sm px-3 d-none d-sm-inline-block">
                    Đăng ký
                  </Link>
                </div>
              )}
            </Col>
          </Row>
        </Container>

        {/* Sub-header navigation */}
        <Nav className="bg-light border-top py-2" aria-label="Danh mục sản phẩm">
          <Container className="d-flex align-items-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3 gap-md-4 overflow-auto text-nowrap py-1">
              <Link to="/products" className="fw-bold text-dark text-decoration-none d-flex align-items-center gap-2">
                <i className="bi bi-grid-fill text-primary" aria-hidden="true"></i> Tất cả sản phẩm
              </Link>
              {categories.slice(0, 5).map((category) => (
                <Link key={category.id} to={`/products?category=${category.id}`} className="text-secondary text-decoration-none small">
                  {category.name}
                </Link>
              ))}
            </div>
            {isAuthenticated && user?.role === 'admin' && (
              <div className="d-none d-md-block flex-shrink-0">
                <Link to="/admin" className="badge bg-light text-secondary border text-decoration-none">
                  <i className="bi bi-gear-fill me-1" aria-hidden="true"></i> Trang Admin
                </Link>
              </div>
            )}
          </Container>
        </Nav>
      </header>

      <MiniCartDrawer isOpen={isMiniCartOpen} onClose={() => setIsMiniCartOpen(false)} />
    </>
  );
}
