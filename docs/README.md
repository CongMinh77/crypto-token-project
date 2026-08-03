# NCM Token - Tài liệu kỹ thuật

Chào mừng bạn đến với tài liệu kỹ thuật của NCM Token. Trang này cung cấp thông tin chi tiết về kiến trúc, triển khai và sử dụng NCM Token.

## Giới thiệu

NCM Token là một dự án tiền mã hóa được xây dựng trên nền tảng Ethereum, tuân theo chuẩn ERC-20. Dự án này cung cấp một hệ sinh thái hoàn chỉnh với các tính năng như staking, vesting và quản trị phi tập trung.

## Kiến trúc

NCM Token được phát triển dựa trên các hợp đồng thông minh sau:

1. **NCMToken.sol**: Hợp đồng chính triển khai chuẩn ERC-20 với các tính năng bổ sung như burning, minting và pausing.
2. **NCMStaking.sol**: Hợp đồng cho phép người dùng stake token để nhận phần thưởng.
3. **NCMVesting.sol**: Hợp đồng quản lý việc giải ngân token theo thời gian.
4. **NCMGovernance.sol**: Hợp đồng quản trị phi tập trung cho phép người nắm giữ token tham gia vào quá trình ra quyết định.
5. **NCMTimelock.sol**: Hợp đồng bổ sung cho quản trị, thêm độ trễ cho các hành động quản trị.

## Thông số kỹ thuật

- **Tên**: NCM Digital Token
- **Ký hiệu**: NCM
- **Chuẩn**: ERC-20
- **Tổng cung ban đầu**: 100,000,000 NCM
- **Tổng cung tối đa**: 1,000,000,000 NCM
- **Blockchain**: Ethereum
- **Phiên bản Solidity**: 0.8.20

## Hướng dẫn sử dụng

### 1. NCMToken

#### Khởi tạo

```solidity
constructor(
    address initialOwner,
    uint256 initialSupply,
    uint256 tokenCap
)
```

- `initialOwner`: Địa chỉ chủ sở hữu ban đầu
- `initialSupply`: Tổng cung ban đầu
- `tokenCap`: Giới hạn tổng cung tối đa

#### Phương thức chính

- `mint(address to, uint256 amount)`: Tạo thêm token
- `burn(uint256 amount)`: Đốt token
- `pause()`: Tạm dừng giao dịch
- `unpause()`: Tiếp tục giao dịch
- `transfer(address to, uint256 amount)`: Chuyển token
- `approve(address spender, uint256 amount)`: Phê duyệt cho phép sử dụng token
- `transferFrom(address from, address to, uint256 amount)`: Chuyển token thay mặt người khác

### 2. NCMStaking

#### Khởi tạo

```solidity
constructor(
    IERC20 _stakingToken,
    uint256 _rewardRate,
    address initialOwner
)
```

- `_stakingToken`: Địa chỉ hợp đồng token
- `_rewardRate`: Tỷ lệ phần thưởng mỗi giây
- `initialOwner`: Địa chỉ chủ sở hữu ban đầu

#### Phương thức chính

- `stake(uint256 _amount)`: Stake token
- `withdraw(uint256 _amount)`: Rút token đã stake
- `getReward()`: Nhận phần thưởng
- `getUserStakingInfo(address _user)`: Lấy thông tin staking của người dùng

### 3. NCMVesting

#### Khởi tạo

```solidity
constructor(
    IERC20 _token,
    address initialOwner
)
```

- `_token`: Địa chỉ hợp đồng token
- `initialOwner`: Địa chỉ chủ sở hữu ban đầu

#### Phương thức chính

- `createVestingSchedule(...)`: Tạo lịch trình vesting mới
- `release(bytes32 _scheduleId)`: Giải ngân token theo lịch trình
- `revoke(bytes32 _scheduleId)`: Thu hồi lịch trình vesting
- `getVestingSchedule(bytes32 _scheduleId)`: Lấy thông tin lịch trình vesting

### 4. NCMGovernance

#### Khởi tạo

```solidity
constructor(
    IVotes _token,
    TimelockController _timelock
)
```

- `_token`: Token được sử dụng để bỏ phiếu
- `_timelock`: Bộ điều khiển timelock

#### Phương thức chính

- `propose(...)`: Tạo đề xuất mới
- `castVote(...)`: Bỏ phiếu cho đề xuất
- `execute(...)`: Thực thi đề xuất đã được thông qua
- `cancel(...)`: Hủy đề xuất

## Triển khai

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

## Bảo mật

NCM Token được phát triển với các tiêu chuẩn bảo mật cao nhất:

1. Sử dụng thư viện OpenZeppelin đã được kiểm toán
2. Tuân thủ các tiêu chuẩn ERC-20 và các extension an toàn
3. Triển khai các biện pháp bảo vệ chống tràn số
4. Kiểm soát quyền truy cập thông qua Ownable
5. Khả năng tạm dừng trong trường hợp khẩn cấp

## Liên hệ

Nếu bạn có bất kỳ câu hỏi nào, vui lòng liên hệ chúng tôi qua:

- Email: contact@ncmtoken.com
- Twitter: @NCMToken
- Telegram: t.me/NCMToken
