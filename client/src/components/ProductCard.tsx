import React, { useState } from 'react';
import { Badge, Button, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Product } from '../types';
import { useCartStore } from '../store/useCartStore';
import { useProductStore } from '../store/useProductStore';
import { toast } from '../store/useToastStore';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCartStore();
  const { wishlist, toggleWishlist } = useProductStore();
  const [adding, setAdding] = useState(false);

  const isLiked = wishlist.some((id) => String(id) === String(product.id));
  const quickAddVariant = product.variants?.find((variant) => variant.stock > 0);
  const availableStock = product.variants?.length ? Boolean(quickAddVariant) : product.stock > 0;

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!availableStock || adding) return;

    setAdding(true);
    try {
      await addToCart(product, { quantity: 1, variantId: quickAddVariant?.id });
      toast.success(`Đã thêm "${product.name}" vào giỏ hàng.`, 'Giỏ hàng');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không thể thêm sản phẩm vào giỏ hàng.');
    } finally {
      setAdding(false);
    }
  };

  const handleToggleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await toggleWishlist(product.id);
      toast.info(isLiked ? 'Đã bỏ khỏi danh sách yêu thích.' : 'Đã thêm vào danh sách yêu thích.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không thể cập nhật danh sách yêu thích.');
    }
  };

  return (
    <Card className="h-100 sh-card product-card-hover border-0 position-relative overflow-hidden">
      {product.discountPercent && product.discountPercent > 0 && (
        <Badge bg="danger" className="position-absolute top-0 start-0 m-2 z-1">
          -{product.discountPercent}%
        </Badge>
      )}

      <Button
        variant="light"
        size="sm"
        type="button"
        onClick={handleToggleLike}
        aria-label={isLiked ? `Bỏ yêu thích ${product.name}` : `Thêm ${product.name} vào yêu thích`}
        className="position-absolute top-0 end-0 m-2 rounded-circle shadow-sm z-1 d-flex align-items-center justify-content-center p-0"
        style={{ width: '32px', height: '32px' }}
      >
        <i className={`bi ${isLiked ? 'bi-heart-fill text-danger' : 'bi-heart text-muted'}`} aria-hidden="true"></i>
      </Button>

      <Link to={`/products/${product.id}`} className="text-decoration-none">
        <div className="product-card-img-wrap d-flex align-items-center justify-content-center p-3">
          <img
            src={product.thumbnail}
            alt={product.name}
            loading="lazy"
            className="img-fluid"
          />
        </div>
      </Link>

      <Card.Body className="d-flex flex-column p-3">
        <div className="small text-muted mb-1 text-truncate">{product.categoryName}</div>
        <Card.Title as="h6" className="fw-bold mb-2 text-truncate fs-6" title={product.name}>
          <Link to={`/products/${product.id}`} className="text-dark text-decoration-none">
            {product.name}
          </Link>
        </Card.Title>

        <div className="d-flex align-items-center mb-2 small">
          <span className="text-warning me-1" aria-hidden="true">
            <i className="bi bi-star-fill"></i>
          </span>
          <span className="fw-semibold me-1">{product.rating}</span>
          <span className="text-muted">({product.reviewsCount})</span>
        </div>

        <div className="mt-auto">
          <div className="d-flex align-items-baseline flex-wrap gap-1 mb-2">
            <span className="text-danger fw-bold fs-6">
              {product.price.toLocaleString('vi-VN')} ₫
            </span>
            {product.originalPrice && (
              <span className="text-muted small text-decoration-line-through">
                {product.originalPrice.toLocaleString('vi-VN')} ₫
              </span>
            )}
          </div>

          <Button
            variant="outline-primary"
            size="sm"
            type="button"
            onClick={handleQuickAdd}
            disabled={!availableStock || adding}
            className="w-100 d-flex align-items-center justify-content-center gap-1"
          >
            <i className="bi bi-cart-plus" aria-hidden="true"></i>
            <span>{adding ? 'Đang thêm...' : availableStock ? 'Thêm vào giỏ' : 'Hết hàng'}</span>
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
}
