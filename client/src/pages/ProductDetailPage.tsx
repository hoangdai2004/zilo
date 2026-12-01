import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Card,
  Col,
  Container,
  Form,
  InputGroup,
  Row,
  Tab,
  Table,
  Tabs,
} from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';
import { useProductStore } from '../store/useProductStore';
import { useCartStore } from '../store/useCartStore';
import { Product } from '../types';
import { api } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { toast } from '../store/useToastStore';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ProductDetailSkeleton } from '../components/common/Skeletons';
import { EmptyState, ErrorState } from '../components/common/StateMessage';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { products, wishlist, toggleWishlist, setProduct } = useProductStore();
  const { addToCart } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  const product: Product | undefined = products.find((p) => String(p.id) === String(id));
  useDocumentTitle(product ? product.name : undefined);

  const [isLoadingProduct, setIsLoadingProduct] = useState(!product);
  const [loadError, setLoadError] = useState('');
  const [selectedImage, setSelectedImage] = useState<string>(product?.thumbnail || '');
  const [selectedColor, setSelectedColor] = useState<string>(product?.colors?.[0] || '');
  const [selectedStorage, setSelectedStorage] = useState<string>(product?.storageOptions?.[0] || '');
  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<string>('desc');
  const [isAdding, setIsAdding] = useState(false);
  const [addError, setAddError] = useState('');

  const [reviews, setReviews] = useState<any[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [reviewsError, setReviewsError] = useState('');
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewFieldErrors, setReviewFieldErrors] = useState<{ comment?: string }>({});
  const [reviewImages, setReviewImages] = useState<string[]>([]);
  const [isUploadingReviewImage, setIsUploadingReviewImage] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const loadProductDetail = useCallback(async () => {
    if (!id) return;
    setIsLoadingProduct(true);
    setLoadError('');
    try {
      const detail = await api.products.getById(id);
      if (!detail) {
        setLoadError('Không tìm thấy sản phẩm này.');
        return;
      }
      setProduct(detail);
      setSelectedImage(detail.thumbnail);
      setSelectedColor(detail.colors?.[0] || '');
      setSelectedStorage(detail.storageOptions?.[0] || '');
    } catch (error: unknown) {
      setLoadError(error instanceof Error ? error.message : 'Không thể tải thông tin sản phẩm.');
    } finally {
      setIsLoadingProduct(false);
    }
  }, [id, setProduct]);

  useEffect(() => {
    void loadProductDetail();
  }, [loadProductDetail]);

  useEffect(() => {
    let active = true;
    setLoadingReviews(true);
    setReviewsError('');
    api.reviews.getAll(id || '')
      .then((data) => {
        if (active) setReviews(data);
      })
      .catch((error: unknown) => {
        if (active) setReviewsError(error instanceof Error ? error.message : 'Không thể tải đánh giá.');
      })
      .finally(() => {
        if (active) setLoadingReviews(false);
      });
    return () => { active = false; };
  }, [id]);

  if (isLoadingProduct && !product) {
    return (
      <Container className="py-4">
        <ProductDetailSkeleton />
      </Container>
    );
  }

  if (loadError && !product) {
    return (
      <Container className="py-5">
        <ErrorState
          title="Không tải được sản phẩm"
          message={loadError}
          onRetry={() => void loadProductDetail()}
        />
      </Container>
    );
  }

  if (!product) {
    return (
      <Container className="py-5">
        <EmptyState
          icon="bi-box-seam"
          title="Không tìm thấy sản phẩm"
          description="Sản phẩm này có thể đã ngừng kinh doanh hoặc đường dẫn không chính xác."
          actionLabel="Quay lại danh sách"
          actionTo="/products"
        />
      </Container>
    );
  }

  const isLiked = wishlist.some((itemId) => String(itemId) === String(product.id));
  const selectedVariant = product.variants?.find((variant) =>
    (!selectedColor || variant.color === selectedColor) &&
    (!selectedStorage || (variant.storage || variant.size) === selectedStorage)
  );
  const availableStock = selectedVariant?.stock ?? product.stock;
  const activePrice = selectedVariant?.price ?? product.price;

  const handleAddToCart = async () => {
    setAddError('');
    if (product.variants?.length && !selectedVariant) {
      setAddError('Tổ hợp màu sắc / dung lượng này hiện không có sẵn.');
      return;
    }
    if (availableStock < 1) {
      setAddError('Sản phẩm hiện đã hết hàng.');
      return;
    }

    setIsAdding(true);
    try {
      await addToCart(product, {
        color: selectedColor,
        storage: selectedStorage,
        quantity,
        variantId: selectedVariant?.id,
      });
      toast.success(`Đã thêm ${quantity}x "${product.name}" vào giỏ hàng!`, 'Giỏ hàng');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Không thể thêm sản phẩm vào giỏ.';
      setAddError(msg);
      toast.error(msg);
    } finally {
      setIsAdding(false);
    }
  };

  const handleToggleWishlist = async () => {
    try {
      await toggleWishlist(product.id);
      toast.info(isLiked ? 'Đã bỏ khỏi danh sách yêu thích.' : 'Đã thêm vào danh sách yêu thích.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không thể cập nhật danh sách yêu thích.');
    }
  };

  const handleUploadReviewImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (reviewImages.length >= 3) {
      toast.warning('Bạn chỉ có thể đính kèm tối đa 3 ảnh.');
      return;
    }
    setIsUploadingReviewImage(true);
    try {
      const url = await api.upload.image(file);
      setReviewImages((prev) => [...prev, url]);
      toast.success('Đã tải ảnh lên.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không thể tải ảnh lên.');
    } finally {
      setIsUploadingReviewImage(false);
      e.target.value = '';
    }
  };

  const handleReviewSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setReviewsError('');
    setReviewFieldErrors({});

    const trimmedComment = reviewForm.comment.trim();
    if (!trimmedComment) {
      setReviewFieldErrors({ comment: 'Vui lòng nhập nhận xét của bạn trước khi gửi.' });
      return;
    }

    setIsSubmittingReview(true);
    try {
      await api.reviews.create(product.id, {
        rating: reviewForm.rating,
        comment: trimmedComment,
        images: reviewImages,
      });
      setReviews(await api.reviews.getAll(product.id));
      const refreshedProduct = await api.products.getById(product.id);
      if (refreshedProduct) setProduct(refreshedProduct);
      setReviewForm({ rating: 5, comment: '' });
      setReviewImages([]);
      toast.success('Cảm ơn bạn! Đánh giá đã được ghi nhận.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Không thể gửi đánh giá.';
      setReviewsError(msg);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <Container className="py-4">
      <Breadcrumb className="small mb-4">
        <Breadcrumb.Item linkAs={Link} linkProps={{ to: '/' }}>Trang chủ</Breadcrumb.Item>
        <Breadcrumb.Item linkAs={Link} linkProps={{ to: `/products?category=${product.categoryId}` }}>
          {product.categoryName}
        </Breadcrumb.Item>
        <Breadcrumb.Item active>{product.name}</Breadcrumb.Item>
      </Breadcrumb>

      {/* Product Main Section */}
      <Card className="sh-card-static border-0 p-3 p-md-4 mb-4">
        <Row className="g-4">
          {/* Gallery */}
          <Col xs={12} md={5}>
            <div className="d-flex flex-column gap-3">
              <div
                className="d-flex align-items-center justify-content-center bg-white border rounded-3 p-3 p-md-4"
                style={{ height: '380px' }}
              >
                <img
                  src={selectedImage}
                  alt={product.name}
                  className="img-fluid"
                  style={{ maxHeight: '340px', objectFit: 'contain' }}
                />
              </div>

              {product.images && product.images.length > 1 && (
                <div className="d-flex gap-2 overflow-auto pb-1">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImage(img)}
                      aria-label={`Xem ảnh ${idx + 1} của ${product.name}`}
                      className={`btn p-1 border rounded-2 flex-shrink-0 ${selectedImage === img ? 'border-primary border-2' : ''}`}
                      style={{ width: '70px', height: '70px' }}
                    >
                      <img src={img} alt={`${product.name} - ${idx + 1}`} loading="lazy" className="img-fluid h-100 w-100 object-fit-contain" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Col>

          {/* Info & Variant Selection */}
          <Col xs={12} md={7}>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              {product.brandName && <Badge bg="light" text="primary" className="border">{product.brandName}</Badge>}
              {selectedVariant?.sku && (
                <span className="small text-muted font-monospace">SKU: {selectedVariant.sku}</span>
              )}
            </div>

            <h2 className="fw-bold text-dark mb-2">{product.name}</h2>

            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <div className="text-warning" aria-label={`Đánh giá ${product.rating} trên 5 sao`}>
                {Array.from({ length: 5 }, (_, index) => (
                  <i key={index} className={`bi ${index < Math.round(product.rating) ? 'bi-star-fill' : 'bi-star'}`} aria-hidden="true"></i>
                ))}
              </div>
              <span className="fw-semibold">{product.rating}</span>
              <span className="text-muted">({product.reviewsCount} đánh giá)</span>
              <Badge bg={availableStock > 0 ? 'success' : 'danger'} className="ms-1">
                {availableStock > 0 ? `Còn hàng (${availableStock})` : 'Hết hàng'}
              </Badge>
            </div>

            {/* Price */}
            <div className="bg-light p-3 rounded-3 mb-4 d-flex align-items-center flex-wrap gap-3">
              <span className="fs-2 fw-bold text-danger">
                {activePrice.toLocaleString('vi-VN')} ₫
              </span>
              {product.originalPrice && product.originalPrice > activePrice && (
                <span className="text-muted text-decoration-line-through fs-5">
                  {product.originalPrice.toLocaleString('vi-VN')} ₫
                </span>
              )}
              {product.discountPercent && product.discountPercent > 0 && (
                <Badge bg="danger">-{product.discountPercent}%</Badge>
              )}
            </div>

            {addError && (
              <Alert variant="danger" className="py-2 small" role="alert">
                {addError}
              </Alert>
            )}

            {/* Color Selector */}
            {product.colors && product.colors.length > 0 && (
              <div className="mb-3">
                <div className="fw-semibold text-dark mb-2 small">
                  Màu sắc: <span className="text-primary">{selectedColor}</span>
                </div>
                <div className="d-flex flex-wrap gap-2">
                  {product.colors.map((color) => {
                    const disabled = Boolean(
                      product.variants?.length &&
                      !product.variants.some(
                        (v) => v.color === color && (!selectedStorage || (v.storage || v.size) === selectedStorage)
                      )
                    );
                    return (
                      <Button
                        key={color}
                        type="button"
                        size="sm"
                        variant={selectedColor === color ? 'primary' : 'outline-secondary'}
                        className="px-3 rounded-pill"
                        disabled={disabled}
                        onClick={() => setSelectedColor(color)}
                      >
                        {color}
                      </Button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Storage / Size Selector */}
            {product.storageOptions && product.storageOptions.length > 0 && (
              <div className="mb-4">
                <div className="fw-semibold text-dark mb-2 small">
                  Dung lượng / Kích thước: <span className="text-primary">{selectedStorage}</span>
                </div>
                <div className="d-flex flex-wrap gap-2">
                  {product.storageOptions.map((opt) => {
                    const disabled = Boolean(
                      product.variants?.length &&
                      !product.variants.some(
                        (v) => (!selectedColor || v.color === selectedColor) && (v.storage || v.size) === opt
                      )
                    );
                    return (
                      <Button
                        key={opt}
                        type="button"
                        size="sm"
                        variant={selectedStorage === opt ? 'primary' : 'outline-secondary'}
                        className="px-3 rounded-3"
                        disabled={disabled}
                        onClick={() => setSelectedStorage(opt)}
                      >
                        {opt}
                      </Button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mb-4 d-flex align-items-center gap-3">
              <Form.Label htmlFor="detail-quantity" className="fw-semibold text-dark mb-0 small">
                Số lượng:
              </Form.Label>
              <InputGroup style={{ width: '135px' }}>
                <Button
                  variant="outline-secondary"
                  type="button"
                  aria-label="Giảm số lượng"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  -
                </Button>
                <Form.Control
                  id="detail-quantity"
                  type="text"
                  className="text-center bg-white"
                  value={quantity}
                  readOnly
                  aria-label="Số lượng mua"
                />
                <Button
                  variant="outline-secondary"
                  type="button"
                  aria-label="Tăng số lượng"
                  disabled={quantity >= availableStock}
                  onClick={() => setQuantity((q) => Math.min(availableStock, q + 1))}
                >
                  +
                </Button>
              </InputGroup>
            </div>

            {/* Action Buttons */}
            <div className="d-flex flex-wrap gap-3 mb-4">
              <Button
                variant="primary"
                size="lg"
                type="button"
                onClick={() => void handleAddToCart()}
                disabled={isAdding || availableStock < 1 || Boolean(product.variants?.length && !selectedVariant)}
                className="px-4 d-flex align-items-center gap-2 shadow-sm"
              >
                <i className="bi bi-cart-plus-fill fs-5" aria-hidden="true"></i>
                <span>{isAdding ? 'Đang thêm...' : 'Thêm vào giỏ hàng'}</span>
              </Button>
              <Button
                variant={isLiked ? 'danger' : 'outline-danger'}
                size="lg"
                type="button"
                onClick={() => void handleToggleWishlist()}
                className="px-4"
              >
                <i className={`bi ${isLiked ? 'bi-heart-fill' : 'bi-heart'} me-1`} aria-hidden="true"></i>
                <span>{isLiked ? 'Đã yêu thích' : 'Yêu thích'}</span>
              </Button>
            </div>

            {/* Guarantees */}
            <div className="border-top pt-3 d-flex flex-column gap-2 text-muted small">
              <div className="d-flex align-items-center gap-2">
                <i className="bi bi-truck text-primary" aria-hidden="true"></i> Giao hàng nhanh 2-3 ngày toàn quốc
              </div>
              <div className="d-flex align-items-center gap-2">
                <i className="bi bi-arrow-counterclockwise text-success" aria-hidden="true"></i> Đổi trả miễn phí trong 7 ngày
              </div>
              <div className="d-flex align-items-center gap-2">
                <i className="bi bi-shield-check text-warning" aria-hidden="true"></i> Bảo hành chính hãng 12 tháng
              </div>
            </div>
          </Col>
        </Row>
      </Card>

      {/* Tabs: Description, Specs, Reviews */}
      <Card className="sh-card-static border-0 p-3 p-md-4">
        <Tabs
          activeKey={activeTab}
          onSelect={(key) => setActiveTab(key || 'desc')}
          id="product-detail-tabs"
          className="mb-4 fw-semibold"
        >
          <Tab eventKey="desc" title="Mô tả sản phẩm">
            <div className="lh-lg text-secondary">
              <p>{product.description || 'Thông tin mô tả đang được cập nhật.'}</p>
              <p className="mb-0">
                Sở hữu ngay sản phẩm chính hãng tại Zilo để nhận trọn bộ quà tặng và ưu đãi bảo hành đặc quyền.
              </p>
            </div>
          </Tab>

          <Tab eventKey="specs" title="Thông số kỹ thuật">
            {product.specs ? (
              <Table striped bordered responsive className="mb-0">
                <tbody>
                  {Object.entries(product.specs).map(([key, val]) => (
                    <tr key={key}>
                      <th scope="row" style={{ width: '30%' }}>{key}</th>
                      <td>{val}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            ) : (
              <p className="text-muted mb-0">Thông số kỹ thuật đang được cập nhật...</p>
            )}
          </Tab>

          <Tab eventKey="reviews" title={`Đánh giá (${product.reviewsCount})`}>
            <div className="d-flex align-items-center gap-3 mb-4 p-3 bg-light rounded-3">
              <div className="display-4 fw-bold text-warning">{product.rating}</div>
              <div>
                <div className="text-warning fs-5">
                  {Array.from({ length: 5 }, (_, index) => (
                    <i key={index} className={`bi ${index < Math.round(product.rating) ? 'bi-star-fill' : 'bi-star'}`} aria-hidden="true"></i>
                  ))}
                </div>
                <div className="text-muted small">Dựa trên {product.reviewsCount} lượt đánh giá thực tế</div>
              </div>
            </div>

            {reviewsError && (
              <Alert variant="danger" className="py-2 small" role="alert">
                {reviewsError}
              </Alert>
            )}

            {loadingReviews ? (
              <p className="text-muted small">Đang tải đánh giá...</p>
            ) : reviews.length === 0 ? (
              <p className="text-muted small mb-0">Sản phẩm chưa có đánh giá nào.</p>
            ) : (
              <div className="d-flex flex-column gap-3">
                {reviews.map((review) => (
                  <div className="border-bottom pb-3" key={review.id}>
                    <div className="d-flex justify-content-between mb-1">
                      <span className="fw-semibold text-dark">{review.user?.name || 'Khách hàng'}</span>
                      <span className="text-muted small">{new Date(review.created_at).toLocaleDateString('vi-VN')}</span>
                    </div>
                    <div className="text-warning small mb-1" aria-label={`${review.rating} trên 5 sao`}>
                      {'★'.repeat(Number(review.rating))}
                    </div>
                    <p className="text-secondary small mb-2">{review.comment || 'Không có nhận xét.'}</p>
                    {review.images && Array.isArray(review.images) && review.images.length > 0 && (
                      <div className="d-flex flex-wrap gap-2 mt-2">
                        {review.images.map((imgUrl: string, imgIdx: number) => (
                          <a key={imgIdx} href={imgUrl} target="_blank" rel="noopener noreferrer">
                            <img
                              src={imgUrl}
                              alt={`Ảnh đánh giá ${imgIdx + 1}`}
                              loading="lazy"
                              className="rounded-3 border object-fit-cover"
                              style={{ width: '64px', height: '64px' }}
                            />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <hr className="my-4" />

            {isAuthenticated ? (
              <Form onSubmit={handleReviewSubmit} noValidate>
                <h6 className="fw-bold mb-3">Viết đánh giá của bạn</h6>
                <Form.Group controlId="reviewRating" className="mb-3" style={{ maxWidth: 200 }}>
                  <Form.Label className="small fw-semibold">Số sao đánh giá</Form.Label>
                  <Form.Select
                    value={reviewForm.rating}
                    disabled={isSubmittingReview}
                    onChange={(event) => setReviewForm({ ...reviewForm, rating: Number(event.target.value) })}
                  >
                    {[5, 4, 3, 2, 1].map((rating) => (
                      <option value={rating} key={rating}>{rating} sao</option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group controlId="reviewComment" className="mb-3">
                  <Form.Label className="small fw-semibold">Nhận xét chi tiết <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    maxLength={1000}
                    placeholder="Chia sẻ trải nghiệm thực tế về sản phẩm..."
                    value={reviewForm.comment}
                    isInvalid={Boolean(reviewFieldErrors.comment)}
                    disabled={isSubmittingReview}
                    onChange={(event) => {
                      setReviewForm({ ...reviewForm, comment: event.target.value });
                      if (reviewFieldErrors.comment) setReviewFieldErrors({});
                    }}
                  />
                  <Form.Control.Feedback type="invalid">
                    {reviewFieldErrors.comment}
                  </Form.Control.Feedback>
                </Form.Group>

                <div className="mb-3">
                  <div className="form-label small fw-semibold d-block">Hình ảnh thực tế (tối đa 3 ảnh):</div>
                  <div className="d-flex flex-wrap align-items-center gap-2">
                    {reviewImages.map((img, idx) => (
                      <div key={idx} className="position-relative">
                        <img
                          src={img}
                          alt={`Ảnh tải lên ${idx + 1}`}
                          loading="lazy"
                          className="rounded-2 border object-fit-cover"
                          style={{ width: '60px', height: '60px' }}
                        />
                        <button
                          type="button"
                          aria-label={`Xóa ảnh ${idx + 1}`}
                          className="btn btn-danger btn-sm p-0 position-absolute top-0 end-0 rounded-circle"
                          style={{ width: '18px', height: '18px', lineHeight: '14px', fontSize: '10px' }}
                          onClick={() => setReviewImages((prev) => prev.filter((_, i) => i !== idx))}
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                    {reviewImages.length < 3 && (
                      <label className="btn btn-outline-secondary btn-sm d-flex flex-column align-items-center justify-content-center p-2 rounded-2 cursor-pointer mb-0" style={{ width: '60px', height: '60px' }}>
                        <i className="bi bi-camera fs-5" aria-hidden="true"></i>
                        <span className="visually-hidden">Tải ảnh đánh giá</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="d-none"
                          disabled={isUploadingReviewImage || isSubmittingReview}
                          onChange={handleUploadReviewImage}
                        />
                      </label>
                    )}
                    {isUploadingReviewImage && <span className="small text-muted">Đang tải ảnh lên...</span>}
                  </div>
                </div>

                <Button variant="primary" size="sm" type="submit" disabled={isUploadingReviewImage || isSubmittingReview}>
                  {isSubmittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
                </Button>
              </Form>
            ) : (
              <p className="small text-muted mb-0">
                <Link to="/sign-in" className="text-primary fw-semibold">Đăng nhập</Link> để gửi đánh giá của bạn.
              </p>
            )}
          </Tab>
        </Tabs>
      </Card>
    </Container>
  );
}
