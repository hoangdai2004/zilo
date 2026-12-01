export interface DistrictOption {
  name: string;
  wards: string[];
}

export interface CityOption {
  name: string;
  districts: DistrictOption[];
}

export const VIETNAM_LOCATIONS: CityOption[] = [
  {
    name: 'TP. Hồ Chí Minh',
    districts: [
      {
        name: 'Quận 1',
        wards: ['Phường Bến Nghé', 'Phường Bến Thành', 'Phường Đa Kao', 'Phường Tân Định', 'Phường Nguyễn Thái Bình'],
      },
      {
        name: 'Quận 3',
        wards: ['Phường Võ Thị Sáu', 'Phường 1', 'Phường 2', 'Phường 5', 'Phường 9', 'Phường 14'],
      },
      {
        name: 'Quận 7',
        wards: ['Phường Tân Phong', 'Phường Tân Phú', 'Phường Phú Mỹ', 'Phường Tân Hưng', 'Phường Bình Thuận'],
      },
      {
        name: 'Quận Bình Thạnh',
        wards: ['Phường 1', 'Phường 2', 'Phường 11', 'Phường 19', 'Phường 22', 'Phường 25'],
      },
      {
        name: 'TP. Thủ Đức',
        wards: ['Phường Thảo Điền', 'Phường An Phú', 'Phường Linh Trung', 'Phường Hiệp Bình Chánh', 'Phường Phước Long B'],
      },
    ],
  },
  {
    name: 'Hà Nội',
    districts: [
      {
        name: 'Quận Hoàn Kiếm',
        wards: ['Phường Hàng Bạc', 'Phường Hàng Trống', 'Phường Tràng Tiền', 'Phường Lý Thái Tổ', 'Phường Cửa Đông'],
      },
      {
        name: 'Quận Cầu Giấy',
        wards: ['Phường Dịch Vọng', 'Phường Dịch Vọng Hậu', 'Phường Nghĩa Tân', 'Phường Trung Hòa', 'Phường Yên Hòa'],
      },
      {
        name: 'Quận Đống Đa',
        wards: ['Phường Láng Hạ', 'Phường Láng Thượng', 'Phường Ô Chợ Dừa', 'Phường Trung Liệt', 'Phường Phương Mai'],
      },
      {
        name: 'Quận Hai Bà Trưng',
        wards: ['Phường Bạch Mai', 'Phường Minh Khai', 'Phường Lê Đại Hành', 'Phường Phố Huế', 'Phường Vĩnh Tuy'],
      },
      {
        name: 'Quận Nam Từ Liêm',
        wards: ['Phường Mỹ Đình 1', 'Phường Mỹ Đình 2', 'Phường Mễ Trì', 'Phường Trung Văn', 'Phường Tây Mỗ'],
      },
    ],
  },
  {
    name: 'Đà Nẵng',
    districts: [
      {
        name: 'Quận Hải Châu',
        wards: ['Phường Thạch Thang', 'Phường Hải Châu I', 'Phường Hải Châu II', 'Phường Hòa Thuận Đông', 'Phường Phước Ninh'],
      },
      {
        name: 'Quận Thanh Khê',
        wards: ['Phường Chính Gián', 'Phường Thạc Gián', 'Phường Vĩnh Trung', 'Phường Xuân Hà'],
      },
      {
        name: 'Quận Sơn Trà',
        wards: ['Phường An Hải Bắc', 'Phường An Hải Tây', 'Phường Mỹ An', 'Phường Phước Mỹ'],
      },
      {
        name: 'Quận Ngũ Hành Sơn',
        wards: ['Phường Mỹ An', 'Phường Khuê Mỹ', 'Phường Hòa Hải', 'Phường Hòa Quý'],
      },
    ],
  },
  {
    name: 'Hải Phòng',
    districts: [
      {
        name: 'Quận Hồng Bàng',
        wards: ['Phường Hoàng Văn Thụ', 'Phường Minh Khai', 'Phường Phan Bội Châu', 'Phường Sở Dầu'],
      },
      {
        name: 'Quận Ngô Quyền',
        wards: ['Phường Lạch Tray', 'Phường Cầu Đất', 'Phường Gia Viên', 'Phường Đông Khê'],
      },
      {
        name: 'Quận Lê Chân',
        wards: ['Phường An Biên', 'Phường Cát Dài', 'Phường Trần Nguyên Hãn', 'Phường Vĩnh Niệm'],
      },
    ],
  },
  {
    name: 'Cần Thơ',
    districts: [
      {
        name: 'Quận Ninh Kiều',
        wards: ['Phường Tân An', 'Phường An Hòa', 'Phường Cái Khế', 'Phường Xuân Khánh', 'Phường Hưng Lợi'],
      },
      {
        name: 'Quận Cái Răng',
        wards: ['Phường Lê Bình', 'Phường Hưng Phú', 'Phường Hưng Thạnh', 'Phường Ba Láng'],
      },
    ],
  },
  {
    name: 'Bình Dương',
    districts: [
      {
        name: 'TP. Thủ Dầu Một',
        wards: ['Phường Phú Cường', 'Phường Hiệp Thành', 'Phường Chánh Nghĩa', 'Phường Phú Hòa'],
      },
      {
        name: 'TP. Dĩ An',
        wards: ['Phường Dĩ An', 'Phường An Bình', 'Phường Đông Hòa', 'Phường Tân Đông Hiệp'],
      },
      {
        name: 'TP. Thuận An',
        wards: ['Phường Lái Thiêu', 'Phường An Phú', 'Phường Thuận Giao', 'Phường Bình Hòa'],
      },
    ],
  },
  {
    name: 'Đồng Nai',
    districts: [
      {
        name: 'TP. Biên Hòa',
        wards: ['Phường Tân Hiệp', 'Phường Tân Phong', 'Phường Thống Nhất', 'Phường Trảng Dài', 'Phường Quang Vinh'],
      },
      {
        name: 'Huyện Long Thành',
        wards: ['Thị trấn Long Thành', 'Xã An Phước', 'Xã Lộc An', 'Xã Tam An'],
      },
    ],
  },
];

export function getDistrictsByCity(cityName: string): DistrictOption[] {
  return VIETNAM_LOCATIONS.find((c) => c.name === cityName)?.districts || [];
}

export function getWardsByDistrict(cityName: string, districtName: string): string[] {
  return getDistrictsByCity(cityName).find((d) => d.name === districtName)?.wards || [];
}
