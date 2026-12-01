import React, { useCallback, useEffect, useState } from 'react';
import { Badge, Breadcrumb, Button, Card, Col, Container, Form, Offcanvas, Pagination, Row } from 'react-bootstrap';
import { Link, useSearchParams } from 'react-router-dom';
import { useProductStore } from '../store/useProductStore';
import { api } from '../services/api';
import { Product } from '../types';
import ProductCard from '../components/ProductCard';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ProductGridSkeleton } from '../components/common/Skeletons';
import { EmptyState, ErrorState } from '../components/common/StateMessage';

const PRICE_PRESETS = [
  { id: 'all', label: 'Tất cả mức giá' },
  { id: 'under-5m', label: 'Dưới 5 triệu' },
  { id: '5m-15m', label: '5 - 15 triệu' },
  { id: 'over-15m', label: 'Trên 15 triệu' },
  { id: 'custom', label: 'Tùy chỉnh khoảng giá' },
];

export default function ProductsPage() {
  useDocumentTitle('Sản phẩm');
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useProductStore();

  const selectedCategoryParam = searchParams.get('category');
  const searchParam = searchParams.get('search') || '';

  const [selectedCategory, setSelectedCategory] = useState<string | null>(selectedCategoryParam);
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<string>('all');
  const [customMin, setCustomMin] = useState<string>('');
  const [customMax, setCustomMax] = useState<string>('');
  const [appliedCustomMin, setAppliedCustomMin] = useState<number | undefined>();
  const [appliedCustomMax, setAppliedCustomMax] = useState<number | undefined>();
  const [priceError, setPriceError] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('popular');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [showMobileFilter, setShowMobileFilter] = useState<boolean>(false);

  const [productsList, setProductsList] = useState<Product[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [lastPage, setLastPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [availableBrands, setAvailableBrands] = useState<{ id: string | number; name: string }[]>([]);

  useEffect(() => {
    api.brands.getAll()
      .then((data) => setAvailableBrands(data.map((b) => ({ id: b.id, name: b.name }))))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setSelectedCategory(selectedCategoryParam);
  }, [selectedCategoryParam]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchParam, selectedBrand, priceRange, appliedCustomMin, appliedCustomMax, sortBy]);

  const fetchFilteredProducts = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');

    let min_price: number | undefined;
    let max_price: number | undefined;

    if (priceRange === 'under-5m') {
      max_price = 5000000;
    } else if (priceRange === '5m-15m') {
      min_price = 5000000;
      max_price = 15000000;
    } else if (priceRange === 'over-15m') {
      min_price = 15000000;
    } else if (priceRange === 'custom') {
      min_price = appliedCustomMin;
      max_price = appliedCustomMax;
    }

    try {
      const res = await api.products.getPaginated({
        category_id: selectedCategory || undefined,
        brand_id: selectedBrand !== 'all' ? selectedBrand : undefined,
        search: searchParam || undefined,
        min_price,
        max_price,
        sort: sortBy,
        page: currentPage,
        per_page: 12,
      });
      setProductsList(res.items);
      setTotalCount(res.total);
      setLastPage(res.lastPage);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể tải danh sách sản phẩm.');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, selectedBrand, searchParam, priceRange, appliedCustomMin, appliedCustomMax, sortBy, currentPage]);

  useEffect(() => {
    void fetchFilteredProducts();
  }, [fetchFilteredProducts]);

  const handleApplyCustomPrice = (e: React.FormEvent) => {
    e.preventDefault();
    setPriceError('');
    const min = customMin.trim() ? Number(customMin) : undefined;
    const max = customMax.trim() ? Number(customMax) : undefined;
    if (min !== undefined && min < 0) {
      setPriceError('Giá tối thiểu không hợp lệ.');
      return;
    }
    if (max !== undefined && max < 0) {
      setPriceError('Giá tối đa không hợp lệ.');
      return;
    }
    if (min !== undefined && max !== undefined && min > max) {
      setPriceError('Giá tối thiểu không được lớn hơn giá tối đa.');
      return;
    }
    setPriceRange('custom');
    setAppliedCustomMin(min);
    setAppliedCustomMax(max);
  };

  const resetAllFilters = () => {
    setSelectedCategory(null);
    setSelectedBrand('all');
    setPriceRange('all');
    setCustomMin('');
    setCustomMax('');
    setAppliedCustomMin(undefined);
    setAppliedCustomMax(undefined);
    setPriceError('');
    setSearchParams({});
  };

  const pageNumbers = Array.from({ length: lastPage }, (_, index) => index + 1);
  const activeCategoryName = categories.find((c) => String(c.id) === String(selectedCategory))?.name || 'Tất cả sản phẩm';
  const hasActiveFilter = Boolean(selectedCategory || selectedBrand !== 'all' || priceRange !== 'all' || searchParam);

  const filterContent = (
    <>
      <div className="mb-4">
        <div className="fw-semibold small text-muted text-uppercase mb-2">Danh mục</div>
        <div className="d-flex flex-column gap-1">
          <Button
            type="button"
            variant={selectedCategory === null ? 'primary' : 'light'}
            size="sm"
            className="text-start"
            onClick={() => {
              setSelectedCategory(null);
              setSearchParams((params) => {
                params.delete('category');
                return params;
              });
            }}
          >
            Tất cả danh mục
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat.id}
              type="button"
              variant={String(selectedCategory) === String(cat.id) ? 'primary' : 'light'}
              size="sm"
              className="text-start d-flex justify-content-between align-items-center"
              onClick={() => {
                setSelectedCategory(String(cat.id));
                setSearchParams((params) => {
                  params.set('category', String(cat.id));
                  return params;
                });
              }}
            >
              <span>{cat.name}</span>
              {cat.count ? <small className="opacity-75">({cat.count})</small> : null}
            </Button>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <div className="fw-semibold small text-muted text-uppercase mb-2">Khoảng giá</div>
        <div className="d-flex flex-column gap-1">
          {PRICE_PRESETS.map((range) => (
            <Form.Check
              key={range.id}
              type="radio"
              name="priceRange"
              id={`price-preset-${range.id}`}
              label={<span className="small">{range.label}</span>}
              checked={priceRange === range.id}
              onChange={() => {
                setPriceRange(range.id);
                setPriceError('');
              }}
            />
          ))}
        </div>

        {priceRange === 'custom' && (
          <Form onSubmit={handleApplyCustomPrice} className="mt-2 p-2 bg-light rounded border" noValidate>
            <Row className="g-2 mb-2">
              <Col xs={6}>
                <Form.Label htmlFor="filter-min-price" className="visually-hidden">Giá từ</Form.Label>
                <Form.Control
                  id="filter-min-price"
                  size="sm"
                  type="number"
                  min={0}
                  placeholder="Từ (đ)"
                  value={customMin}
                  onChange={(e) => setCustomMin(e.target.value)}
                  isInvalid={Boolean(priceError)}
                />
              </Col>
              <Col xs={6}>
                <Form.Label htmlFor="filter-max-price" className="visually-hidden">Giá đến</Form.Label>
                <Form.Control
                  id="filter-max-price"
                  size="sm"
                  type="number"
                  min={0}
                  placeholder="Đến (đ)"
                  value={customMax}
                  onChange={(e) => setCustomMax(e.target.value)}
                  isInvalid={Boolean(priceError)}
                />
              </Col>
            </Row>
            {priceError && <div className="text-danger small mb-2">{priceError}</div>}
            <Button type="submit" variant="primary" size="sm" className="w-100">
              Áp dụng giá
            </Button>
          </Form>
        )}
      </div>

      <Form.Group controlId="filter-brand" className="mb-3">
        <Form.Label className="fw-semibold small text-muted text-uppercase mb-2">Thương hiệu</Form.Label>
        <Form.Select
          size="sm"
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
        >
          <option value="all">Tất cả thương hiệu</option>
          {availableBrands.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </Form.Select>
      </Form.Group>

      {hasActiveFilter && (
        <Button variant="outline-secondary" size="sm" className="w-100" onClick={resetAllFilters}>
          <i className="bi bi-x-circle me-1" aria-hidden="true"></i> Xóa tất cả bộ lọc
        </Button>
      )}
    </>
  );

  return (
    <Container className="py-4">
      <Breadcrumb className="small mb-4">
        <Breadcrumb.Item linkAs={Link} linkProps={{ to: '/' }}>Trang chủ</Breadcrumb.Item>
        <Breadcrumb.Item active>{activeCategoryName}</Breadcrumb.Item>
      </Breadcrumb>

      {errorMsg && (
        <div className="mb-4">
          <ErrorState message={errorMsg} onRetry={() => void fetchFilteredProducts()} />
        </div>
      )}

      <Row className="g-4">
        {/* Desktop Filter Sidebar */}
        <Col lg={3} className="d-none d-lg-block">
          <Card className="sh-card-static border-0 p-3">
            <h6 className="fw-bold mb-3 border-bottom pb-2">Bộ lọc tìm kiếm</h6>
            {filterContent}
          </Card>
        </Col>

        {/* Mobile Filter Offcanvas */}
        <Offcanvas show={showMobileFilter} onHide={() => setShowMobileFilter(false)} placement="start">
          <Offcanvas.Header closeButton className="border-bottom">
            <Offcanvas.Title className="fw-bold fs-6">Bộ lọc tìm kiếm</Offcanvas.Title>
          </Offcanvas.Header>
          <Offcanvas.Body>{filterContent}</Offcanvas.Body>
        </Offcanvas>

        {/* Right Product Grid */}
        <Col xs={12} lg={9}>
          <Card className="sh-card-static border-0 p-3 mb-4">
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
              <div>
                <h4 className="fw-bold mb-1 d-flex align-items-center flex-wrap gap-2">
                  <span>{activeCategoryName}</span>
                  {searchParam && (
                    <Badge bg="light" text="primary" className="border fs-6 fw-normal">
                      Từ khóa: &quot;{searchParam}&quot;
                    </Badge>
                  )}
                </h4>
                <span className="text-muted small">{totalCount} sản phẩm tìm thấy</span>
              </div>

              <div className="d-flex align-items-center gap-2">
                <Button
                  variant="outline-primary"
                  size="sm"
                  className="d-lg-none"
                  onClick={() => setShowMobileFilter(true)}
                >
                  <i className="bi bi-funnel me-1" aria-hidden="true"></i> Bộ lọc
                </Button>
                <Form.Label htmlFor="products-sort" className="text-muted small text-nowrap mb-0">Sắp xếp:</Form.Label>
                <Form.Select
                  id="products-sort"
                  size="sm"
                  style={{ width: '185px' }}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="popular">Phổ biến nhất</option>
                  <option value="price_asc">Giá: Thấp đến cao</option>
                  <option value="price_desc">Giá: Cao đến thấp</option>
                  <option value="rating">Đánh giá cao nhất</option>
                </Form.Select>
              </div>
            </div>
          </Card>

          {loading ? (
            <ProductGridSkeleton count={8} md={3} lg={4} />
          ) : productsList.length === 0 ? (
            <EmptyState
              icon="bi-search"
              title="Không tìm thấy sản phẩm phù hợp"
              description="Hãy thử thay đổi điều kiện lọc hoặc từ khóa tìm kiếm khác."
              actionLabel="Xóa tất cả bộ lọc"
              onAction={resetAllFilters}
            />
          ) : (
            <Row xs={2} md={3} xl={4} className="g-3 g-md-4 mb-4">
              {productsList.map((product) => (
                <Col key={product.id}>
                  <ProductCard product={product} />
                </Col>
              ))}
            </Row>
          )}

          {!loading && lastPage > 1 && (
            <div className="d-flex justify-content-center mt-4">
              <Pagination aria-label="Phân trang sản phẩm">
                <Pagination.Prev
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((page) => page - 1)}
                >
                  Trước
                </Pagination.Prev>
                {pageNumbers.map((page) => (
                  <Pagination.Item
                    key={page}
                    active={currentPage === page}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </Pagination.Item>
                ))}
                <Pagination.Next
                  disabled={currentPage === lastPage}
                  onClick={() => setCurrentPage((page) => page + 1)}
                >
                  Sau
                </Pagination.Next>
              </Pagination>
            </div>
          )}
        </Col>
      </Row>
    </Container>
  );
}
