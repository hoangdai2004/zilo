import React from 'react';
import { Col, Form, Row } from 'react-bootstrap';
import { VIETNAM_LOCATIONS, getDistrictsByCity, getWardsByDistrict } from '../../data/vietnamLocations';

export interface AddressFieldsValue {
  city: string;
  district: string;
  ward: string;
  addressLine: string;
}

export interface AddressFieldsErrors {
  city?: string;
  district?: string;
  ward?: string;
  addressLine?: string;
}

interface AddressSelectorProps {
  idPrefix?: string;
  value: AddressFieldsValue;
  errors?: AddressFieldsErrors;
  onChange: (nextValue: AddressFieldsValue) => void;
  disabled?: boolean;
}

export default function AddressSelector({
  idPrefix = 'addr',
  value,
  errors = {},
  onChange,
  disabled = false,
}: AddressSelectorProps) {
  const districts = getDistrictsByCity(value.city);
  const wards = getWardsByDistrict(value.city, value.district);

  const cityInList = !value.city || VIETNAM_LOCATIONS.some((c) => c.name === value.city);
  const districtInList = !value.district || districts.some((d) => d.name === value.district);
  const wardInList = !value.ward || wards.includes(value.ward);

  const handleCityChange = (nextCity: string) => {
    onChange({
      ...value,
      city: nextCity,
      district: '',
      ward: '',
    });
  };

  const handleDistrictChange = (nextDistrict: string) => {
    onChange({
      ...value,
      district: nextDistrict,
      ward: '',
    });
  };

  const handleWardChange = (nextWard: string) => {
    onChange({
      ...value,
      ward: nextWard,
    });
  };

  return (
    <Row className="g-3">
      <Col xs={12} md={4}>
        <Form.Group controlId={`${idPrefix}-city`}>
          <Form.Label className="small fw-semibold">
            Tỉnh / Thành phố <span className="text-danger">*</span>
          </Form.Label>
          <Form.Select
            value={value.city}
            onChange={(e) => handleCityChange(e.target.value)}
            isInvalid={Boolean(errors.city)}
            autoComplete="address-level1"
            disabled={disabled}
            aria-describedby={errors.city ? `${idPrefix}-city-error` : undefined}
          >
            <option value="">-- Chọn Tỉnh / Thành --</option>
            {!cityInList && value.city && (
              <option value={value.city}>{value.city}</option>
            )}
            {VIETNAM_LOCATIONS.map((city) => (
              <option key={city.name} value={city.name}>
                {city.name}
              </option>
            ))}
          </Form.Select>
          <Form.Control.Feedback type="invalid" id={`${idPrefix}-city-error`}>
            {errors.city}
          </Form.Control.Feedback>
        </Form.Group>
      </Col>

      <Col xs={12} md={4}>
        <Form.Group controlId={`${idPrefix}-district`}>
          <Form.Label className="small fw-semibold">
            Quận / Huyện <span className="text-danger">*</span>
          </Form.Label>
          {districts.length > 0 || !value.city ? (
            <Form.Select
              value={value.district}
              onChange={(e) => handleDistrictChange(e.target.value)}
              isInvalid={Boolean(errors.district)}
              autoComplete="address-level2"
              disabled={disabled || !value.city}
              aria-describedby={errors.district ? `${idPrefix}-district-error` : undefined}
            >
              <option value="">
                {value.city ? '-- Chọn Quận / Huyện --' : 'Chọn Tỉnh/Thành trước'}
              </option>
              {!districtInList && value.district && (
                <option value={value.district}>{value.district}</option>
              )}
              {districts.map((dist) => (
                <option key={dist.name} value={dist.name}>
                  {dist.name}
                </option>
              ))}
            </Form.Select>
          ) : (
            <Form.Control
              type="text"
              placeholder="Nhập Quận / Huyện"
              value={value.district}
              onChange={(e) => handleDistrictChange(e.target.value)}
              isInvalid={Boolean(errors.district)}
              autoComplete="address-level2"
              disabled={disabled}
            />
          )}
          <Form.Control.Feedback type="invalid" id={`${idPrefix}-district-error`}>
            {errors.district}
          </Form.Control.Feedback>
        </Form.Group>
      </Col>

      <Col xs={12} md={4}>
        <Form.Group controlId={`${idPrefix}-ward`}>
          <Form.Label className="small fw-semibold">
            Phường / Xã <span className="text-danger">*</span>
          </Form.Label>
          {wards.length > 0 || !value.district ? (
            <Form.Select
              value={value.ward}
              onChange={(e) => handleWardChange(e.target.value)}
              isInvalid={Boolean(errors.ward)}
              autoComplete="address-level3"
              disabled={disabled || !value.district}
              aria-describedby={errors.ward ? `${idPrefix}-ward-error` : undefined}
            >
              <option value="">
                {value.district ? '-- Chọn Phường / Xã --' : 'Chọn Quận/Huyện trước'}
              </option>
              {!wardInList && value.ward && (
                <option value={value.ward}>{value.ward}</option>
              )}
              {wards.map((ward) => (
                <option key={ward} value={ward}>
                  {ward}
                </option>
              ))}
            </Form.Select>
          ) : (
            <Form.Control
              type="text"
              placeholder="Nhập Phường / Xã"
              value={value.ward}
              onChange={(e) => handleWardChange(e.target.value)}
              isInvalid={Boolean(errors.ward)}
              autoComplete="address-level3"
              disabled={disabled}
            />
          )}
          <Form.Control.Feedback type="invalid" id={`${idPrefix}-ward-error`}>
            {errors.ward}
          </Form.Control.Feedback>
        </Form.Group>
      </Col>

      <Col xs={12}>
        <Form.Group controlId={`${idPrefix}-line`}>
          <Form.Label className="small fw-semibold">
            Địa chỉ cụ thể (Số nhà, tên đường) <span className="text-danger">*</span>
          </Form.Label>
          <Form.Control
            type="text"
            placeholder="Ví dụ: Số 123 Nguyễn Trãi"
            value={value.addressLine}
            onChange={(e) => onChange({ ...value, addressLine: e.target.value })}
            isInvalid={Boolean(errors.addressLine)}
            autoComplete="street-address"
            disabled={disabled}
            aria-describedby={errors.addressLine ? `${idPrefix}-line-error` : undefined}
          />
          <Form.Control.Feedback type="invalid" id={`${idPrefix}-line-error`}>
            {errors.addressLine}
          </Form.Control.Feedback>
        </Form.Group>
      </Col>
    </Row>
  );
}
