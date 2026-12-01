import React from 'react';
import { Card, Col, Placeholder, Row } from 'react-bootstrap';

export function BannerSkeleton() {
  return (
    <Card className="border-0 rounded-4 overflow-hidden shadow-sm hero-banner bg-white p-4 p-md-5">
      <div className="my-auto">
        <Placeholder animation="glow">
          <Placeholder xs={3} size="lg" className="rounded-pill mb-3" />
        </Placeholder>
        <Placeholder as="h2" animation="glow" className="mb-3">
          <Placeholder xs={7} className="rounded" />
        </Placeholder>
        <Placeholder as="p" animation="glow" className="mb-4">
          <Placeholder xs={6} /> <Placeholder xs={4} />
        </Placeholder>
        <Placeholder.Button variant="primary" xs={3} className="rounded-pill" />
      </div>
    </Card>
  );
}

export function ProductCardSkeleton() {
  return (
    <Card className="h-100 border-0 sh-card-static">
      <div className="p-3">
        <Placeholder animation="glow" className="d-block">
          <Placeholder xs={12} className="rounded-3" style={{ height: '180px' }} />
        </Placeholder>
      </div>
      <Card.Body className="d-flex flex-column">
        <Placeholder as="div" animation="glow" className="mb-2">
          <Placeholder xs={4} size="sm" />
        </Placeholder>
        <Placeholder as="h6" animation="glow" className="mb-2">
          <Placeholder xs={10} />
        </Placeholder>
        <Placeholder as="div" animation="glow" className="mb-3">
          <Placeholder xs={5} size="sm" />
        </Placeholder>
        <div className="mt-auto">
          <Placeholder as="div" animation="glow" className="mb-2">
            <Placeholder xs={6} />
          </Placeholder>
          <Placeholder.Button variant="primary" xs={12} size="sm" />
        </div>
      </Card.Body>
    </Card>
  );
}

export function ProductGridSkeleton({ count = 8, md = 3, lg = 4 }: { count?: number; md?: number; lg?: number }) {
  return (
    <Row xs={2} md={md} lg={lg} className="g-3 g-md-4" aria-label="Đang tải danh sách sản phẩm">
      {Array.from({ length: count }).map((_, idx) => (
        <Col key={idx}>
          <ProductCardSkeleton />
        </Col>
      ))}
    </Row>
  );
}

export function ProductDetailSkeleton() {
  return (
    <Card className="sh-card-static border-0 p-4 mb-4" aria-label="Đang tải chi tiết sản phẩm">
      <Row className="g-4">
        <Col xs={12} md={5}>
          <Placeholder animation="glow">
            <Placeholder xs={12} className="rounded-3 mb-3" style={{ height: '360px' }} />
            <div className="d-flex gap-2">
              {[1, 2, 3, 4].map((item) => (
                <Placeholder key={item} style={{ width: '70px', height: '70px' }} className="rounded-2" />
              ))}
            </div>
          </Placeholder>
        </Col>
        <Col xs={12} md={7}>
          <Placeholder as="h2" animation="glow" className="mb-3">
            <Placeholder xs={8} />
          </Placeholder>
          <Placeholder animation="glow" className="mb-3 d-block">
            <Placeholder xs={4} className="me-2" />
            <Placeholder xs={2} />
          </Placeholder>
          <Placeholder animation="glow" className="mb-4 d-block">
            <Placeholder xs={12} className="rounded-3" style={{ height: '74px' }} />
          </Placeholder>
          <Placeholder animation="glow" className="mb-4 d-block">
            <Placeholder xs={5} className="mb-2 d-block" />
            <Placeholder xs={2} className="me-2 rounded-pill" style={{ height: '32px' }} />
            <Placeholder xs={2} className="me-2 rounded-pill" style={{ height: '32px' }} />
            <Placeholder xs={2} className="rounded-pill" style={{ height: '32px' }} />
          </Placeholder>
          <div className="d-flex gap-3">
            <Placeholder.Button variant="primary" xs={4} size="lg" />
            <Placeholder.Button variant="outline-danger" xs={3} size="lg" />
          </div>
        </Col>
      </Row>
    </Card>
  );
}

export function CartSkeleton() {
  return (
    <Row className="g-4" aria-label="Đang tải giỏ hàng">
      <Col xs={12} lg={8}>
        {[1, 2, 3].map((item) => (
          <Card key={item} className="sh-card-static border-0 p-3 mb-3">
            <Placeholder animation="glow" className="d-flex align-items-center gap-3">
              <Placeholder style={{ width: '80px', height: '80px' }} className="rounded" />
              <div className="flex-grow-1">
                <Placeholder xs={6} className="mb-2 d-block" />
                <Placeholder xs={4} size="sm" className="d-block" />
              </div>
              <Placeholder xs={2} />
            </Placeholder>
          </Card>
        ))}
      </Col>
      <Col xs={12} lg={4}>
        <Card className="sh-card-static border-0 p-4">
          <Placeholder animation="glow">
            <Placeholder xs={7} className="mb-3 d-block" />
            <Placeholder xs={12} className="mb-2 d-block" />
            <Placeholder xs={12} className="mb-4 d-block" />
            <Placeholder.Button variant="primary" xs={12} size="lg" />
          </Placeholder>
        </Card>
      </Col>
    </Row>
  );
}

export function OrderListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="d-flex flex-column gap-3" aria-label="Đang tải danh sách">
      {Array.from({ length: count }).map((_, idx) => (
        <Card key={idx} className="border p-3">
          <Placeholder animation="glow">
            <div className="d-flex justify-content-between mb-3">
              <Placeholder xs={4} />
              <Placeholder xs={2} className="rounded-pill" />
            </div>
            <Placeholder xs={12} className="mb-2" />
            <Placeholder xs={8} size="sm" />
          </Placeholder>
        </Card>
      ))}
    </div>
  );
}
