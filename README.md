# NCM Token - Đồng Tiền Số Việt Nam

NCM Token là một dự án tiền mã hóa được xây dựng trên nền tảng Ethereum, tuân theo chuẩn ERC-20. Dự án này cung cấp một hệ sinh thái hoàn chỉnh với các tính năng như staking, vesting và quản trị phi tập trung.

## Tổng quan

NCM Token được thiết kế để trở thành một đồng tiền số có thể sử dụng trong các giao dịch tài chính và các ứng dụng phi tập trung (DApps) tại Việt Nam. Token được phát triển với các tính năng bảo mật cao và tuân thủ các tiêu chuẩn hiện đại của blockchain.

### Thông số kỹ thuật

- **Tên**: NCM Digital Token
- **Ký hiệu**: NCM
- **Chuẩn**: ERC-20
- **Tổng cung ban đầu**: 100,000,000 NCM
- **Tổng cung tối đa**: 1,000,000,000 NCM
- **Blockchain**: Ethereum

## Tính năng

### 1. Token ERC-20 Cơ bản

- Chuyển token giữa các địa chỉ
- Phê duyệt và chuyển token thay mặt cho người khác
- Xem số dư và tổng cung

### 2. Tính năng Nâng cao

- **Burning**: Cho phép người dùng đốt token để giảm tổng cung
- **Minting**: Cho phép chủ sở hữu tạo thêm token (trong giới hạn tổng cung tối đa)
- **Pausing**: Cho phép tạm dừng giao dịch trong trường hợp khẩn cấp

### 3. Staking

- Người dùng có thể stake token để nhận phần thưởng
- Thời gian stake tối thiểu: 30 ngày
- Phí rút sớm: 10%

### 4. Vesting

- Giải ngân token theo thời gian cho các đối tác, nhà đầu tư và đội ngũ phát triển
- Hỗ trợ nhiều lịch trình vesting khác nhau
- Có thể thu hồi trong một số trường hợp

### 5. Quản trị

- Hệ thống quản trị phi tập trung (DAO)
- Người nắm giữ token có thể đề xuất và bỏ phiếu cho các thay đổi
- Timelock để đảm bảo tính minh bạch và an toàn

## Cài đặt và Phát triển

### Yêu cầu

- Node.js v14+ và npm
- Hardhat

### Cài đặt

```bash
# Clone repository
git clone https://github.com/your-username/vnd-token.git
cd vnd-token

# Cài đặt dependencies
npm install
```

### Biên dịch hợp đồng

```bash
npx hardhat compile
```

### Chạy tests

```bash
npx hardhat test
```

### Triển khai

1. Tạo file `.env` từ `.env.example` và điền thông tin cần thiết:

```
PRIVATE_KEY=your_private_key_here
SEPOLIA_URL=https://sepolia.infura.io/v3/your_infura_project_id
ETHERSCAN_API_KEY=your_etherscan_api_key
```

2. Chạy script triển khai:

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

## Lộ trình phát triển

- [x] Phát triển hợp đồng thông minh ERC-20 cơ bản
- [x] Thêm tính năng staking
- [x] Thêm tính năng vesting
- [x] Thêm tính năng quản trị
- [ ] Kiểm toán bảo mật
- [ ] Triển khai lên mạng thử nghiệm
- [ ] Phát triển frontend
- [ ] Triển khai lên mạng chính

## Xem xét pháp lý

Trước khi triển khai chính thức, cần tham khảo ý kiến chuyên gia pháp lý để đảm bảo tuân thủ các quy định về tiền mã hóa tại Việt Nam và quốc tế.

## Đóng góp

Chúng tôi hoan nghênh mọi đóng góp! Vui lòng gửi pull request hoặc mở issue để thảo luận về các tính năng hoặc sửa lỗi.

## Giấy phép

Dự án này được cấp phép theo giấy phép MIT - xem file [LICENSE](LICENSE) để biết thêm chi tiết.
