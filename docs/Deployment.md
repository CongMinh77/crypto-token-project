# Hướng dẫn triển khai VND Token trên mạng thử nghiệm

Tài liệu này cung cấp hướng dẫn chi tiết về cách triển khai VND Token và các hợp đồng liên quan trên mạng thử nghiệm Sepolia.

## Yêu cầu

Trước khi bắt đầu, hãy đảm bảo bạn đã chuẩn bị:

1. Node.js và npm đã được cài đặt
2. Git đã được cài đặt
3. Ví Ethereum với một số ETH trên mạng Sepolia
4. API key từ Infura hoặc Alchemy
5. API key từ Etherscan (để xác minh hợp đồng)

## Bước 1: Chuẩn bị môi trường

### Clone repository

```bash
git clone https://github.com/your-username/vnd-token.git
cd vnd-token
```

### Cài đặt dependencies

```bash
npm install
```

### Cấu hình môi trường

Tạo file `.env` từ `.env.example`:

```bash
cp .env.example .env
```

Mở file `.env` và điền thông tin cần thiết:

```
PRIVATE_KEY=your_private_key_here
SEPOLIA_URL=https://sepolia.infura.io/v3/your_infura_project_id
ETHERSCAN_API_KEY=your_etherscan_api_key
```

**Lưu ý**: Private key phải được giữ bí mật và không bao giờ được chia sẻ.

## Bước 2: Biên dịch hợp đồng

```bash
npx hardhat compile
```

Lệnh này sẽ biên dịch tất cả các hợp đồng thông minh trong thư mục `contracts/`.

## Bước 3: Triển khai trên mạng thử nghiệm Sepolia

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

Script `deploy.js` sẽ triển khai các hợp đồng sau theo thứ tự:

1. VNDToken
2. VNDStaking
3. VNDVesting
4. VNDTimelock
5. VNDGovernance

Sau khi triển khai, script sẽ thiết lập các vai trò và quyền cần thiết, và cấp token cho hợp đồng staking.

### Kết quả triển khai

Sau khi triển khai thành công, bạn sẽ nhận được các địa chỉ hợp đồng:

```
Deployment complete!
VND Token: 0x...
VND Staking: 0x...
VND Vesting: 0x...
VND Timelock: 0x...
VND Governance: 0x...
```

Hãy lưu lại các địa chỉ này để sử dụng sau.

## Bước 4: Xác minh hợp đồng trên Etherscan

### Xác minh VNDToken

```bash
npx hardhat verify --network sepolia <VNDToken_ADDRESS> <OWNER_ADDRESS> <INITIAL_SUPPLY> <TOKEN_CAP>
```

Thay thế:
- `<VNDToken_ADDRESS>` bằng địa chỉ của hợp đồng VNDToken
- `<OWNER_ADDRESS>` bằng địa chỉ của chủ sở hữu
- `<INITIAL_SUPPLY>` bằng tổng cung ban đầu (ví dụ: "100000000000000000000000000" cho 100 triệu token)
- `<TOKEN_CAP>` bằng giới hạn tổng cung (ví dụ: "1000000000000000000000000000" cho 1 tỷ token)

### Xác minh VNDStaking

```bash
npx hardhat verify --network sepolia <VNDStaking_ADDRESS> <VNDToken_ADDRESS> <REWARD_RATE> <OWNER_ADDRESS>
```

### Xác minh VNDVesting

```bash
npx hardhat verify --network sepolia <VNDVesting_ADDRESS> <VNDToken_ADDRESS> <OWNER_ADDRESS>
```

### Xác minh VNDTimelock

```bash
npx hardhat verify --network sepolia <VNDTimelock_ADDRESS> <MIN_DELAY> "[]" "[]" <OWNER_ADDRESS>
```

### Xác minh VNDGovernance

```bash
npx hardhat verify --network sepolia <VNDGovernance_ADDRESS> <VNDToken_ADDRESS> <VNDTimelock_ADDRESS>
```

## Bước 5: Tương tác với các hợp đồng

Sau khi triển khai, bạn có thể tương tác với các hợp đồng thông qua Etherscan hoặc sử dụng Hardhat console.

### Sử dụng Hardhat console

```bash
npx hardhat console --network sepolia
```

```javascript
// Kết nối với VNDToken
const VNDToken = await ethers.getContractFactory("VNDToken");
const vndToken = await VNDToken.attach("VNDToken_ADDRESS");

// Kiểm tra tổng cung
const totalSupply = await vndToken.totalSupply();
console.log("Total supply:", ethers.utils.formatEther(totalSupply));

// Chuyển token
await vndToken.transfer("RECIPIENT_ADDRESS", ethers.utils.parseEther("1000"));
```

### Tương tác thông qua Etherscan

1. Truy cập Etherscan Sepolia: https://sepolia.etherscan.io/
2. Tìm kiếm địa chỉ hợp đồng
3. Chuyển đến tab "Contract" và chọn "Read Contract" hoặc "Write Contract"
4. Kết nối ví của bạn để thực hiện các giao dịch

## Bước 6: Thiết lập frontend để tương tác với các hợp đồng

1. Cập nhật file cấu hình trong dự án frontend với các địa chỉ hợp đồng mới triển khai
2. Đảm bảo rằng ABI của các hợp đồng được cập nhật
3. Triển khai frontend lên dịch vụ hosting (như Netlify, Vercel, GitHub Pages)

## Bước 7: Kiểm tra các tính năng

### Kiểm tra VNDToken

- Chuyển token giữa các tài khoản
- Phê duyệt và chuyển token thay mặt cho người khác
- Tạo thêm token (chỉ chủ sở hữu)
- Đốt token
- Tạm dừng và tiếp tục giao dịch (chỉ chủ sở hữu)

### Kiểm tra VNDStaking

- Stake token
- Đợi một thời gian để tích lũy phần thưởng
- Nhận phần thưởng
- Rút token sau thời gian stake tối thiểu
- Rút token trước thời gian stake tối thiểu (kiểm tra phí rút sớm)

### Kiểm tra VNDVesting

- Tạo lịch trình vesting mới
- Đợi qua thời gian cliff
- Giải ngân token
- Thu hồi lịch trình vesting (nếu có thể thu hồi)

### Kiểm tra VNDGovernance

- Tạo đề xuất
- Bỏ phiếu cho đề xuất
- Đợi kết thúc thời gian bỏ phiếu
- Đưa đề xuất vào hàng đợi
- Đợi qua thời gian timelock
- Thực thi đề xuất

## Khắc phục sự cố

### Lỗi nonce

Nếu bạn gặp lỗi về nonce, hãy thử reset nonce trong MetaMask hoặc ví của bạn.

### Lỗi gas

Đảm bảo bạn có đủ ETH để trả phí gas. Các hoạt động triển khai và tương tác với hợp đồng có thể tốn nhiều gas.

### Lỗi xác minh hợp đồng

Nếu việc xác minh hợp đồng thất bại, hãy đảm bảo:
- Bạn đang sử dụng cùng phiên bản Solidity khi biên dịch và xác minh
- Các tham số constructor được cung cấp chính xác
- API key Etherscan của bạn hợp lệ

## Kết luận

Sau khi hoàn thành các bước trên, VND Token và các hợp đồng liên quan sẽ được triển khai và sẵn sàng sử dụng trên mạng thử nghiệm Sepolia. Bạn có thể tiếp tục phát triển và kiểm tra các tính năng trước khi triển khai lên mạng chính Ethereum.
