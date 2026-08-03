# VNDStaking - Tài liệu kỹ thuật

## Giới thiệu

VNDStaking là hợp đồng thông minh cho phép người dùng stake token VND để nhận phần thưởng. Hợp đồng này triển khai cơ chế staking với thời gian stake tối thiểu và phí rút sớm.

## Kế thừa

VNDStaking kế thừa từ các hợp đồng sau:

- `Ownable`: Quản lý quyền sở hữu
- `ReentrancyGuard`: Bảo vệ chống tấn công tái nhập (reentrancy)

## Thư viện

VNDStaking sử dụng thư viện sau:

- `SafeERC20`: Xử lý an toàn các giao dịch ERC-20

## Thuộc tính

| Tên | Kiểu dữ liệu | Mô tả |
|-----|--------------|-------|
| `stakingToken` | `IERC20` | Token được stake |
| `rewardRate` | `uint256` | Tỷ lệ phần thưởng mỗi giây |
| `lastUpdateTime` | `uint256` | Thời điểm cuối cùng phần thưởng được cập nhật |
| `rewardPerTokenStored` | `uint256` | Phần thưởng trên mỗi token được lưu trữ |
| `userInfo` | `mapping(address => UserInfo)` | Thông tin staking của người dùng |
| `totalStaked` | `uint256` | Tổng số token đã stake |
| `MINIMUM_STAKING_PERIOD` | `uint256` | Thời gian stake tối thiểu (30 ngày) |
| `EARLY_WITHDRAWAL_FEE` | `uint256` | Phí rút sớm (10%) |
| `FEE_DENOMINATOR` | `uint256` | Mẫu số cho phí (10000) |

## Cấu trúc

### UserInfo

```solidity
struct UserInfo {
    uint256 amount;           // Số lượng token đã stake
    uint256 rewardDebt;       // Phần thưởng đã tích lũy
    uint256 lastStakeTime;    // Thời điểm stake gần nhất
    uint256 totalRewardsClaimed; // Tổng phần thưởng đã nhận
}
```

## Sự kiện

| Tên | Tham số | Mô tả |
|-----|---------|-------|
| `Staked` | `address indexed user, uint256 amount` | Khi người dùng stake token |
| `Withdrawn` | `address indexed user, uint256 amount` | Khi người dùng rút token |
| `RewardPaid` | `address indexed user, uint256 reward` | Khi người dùng nhận phần thưởng |
| `EarlyWithdrawalFee` | `address indexed user, uint256 amount` | Khi áp dụng phí rút sớm |

## Constructor

```solidity
constructor(
    IERC20 _stakingToken,
    uint256 _rewardRate,
    address initialOwner
) Ownable(initialOwner)
```

### Tham số

- `_stakingToken`: Token được stake
- `_rewardRate`: Tỷ lệ phần thưởng mỗi giây
- `initialOwner`: Địa chỉ chủ sở hữu ban đầu

## Phương thức

### updateReward

```solidity
function updateReward(address _user) internal
```

Cập nhật phần thưởng cho người dùng.

#### Tham số

- `_user`: Địa chỉ người dùng cần cập nhật

### rewardPerToken

```solidity
function rewardPerToken() public view returns (uint256)
```

Tính toán phần thưởng trên mỗi token.

#### Trả về

- Phần thưởng trên mỗi token

### earned

```solidity
function earned(address _user) public view returns (uint256)
```

Tính toán phần thưởng đã tích lũy cho người dùng.

#### Tham số

- `_user`: Địa chỉ người dùng

#### Trả về

- Phần thưởng đã tích lũy

### stake

```solidity
function stake(uint256 _amount) external nonReentrant
```

Stake token.

#### Tham số

- `_amount`: Số lượng token cần stake

#### Yêu cầu

- `_amount > 0`: Số lượng phải lớn hơn 0

### withdraw

```solidity
function withdraw(uint256 _amount) external nonReentrant
```

Rút token đã stake.

#### Tham số

- `_amount`: Số lượng token cần rút

#### Yêu cầu

- `_amount > 0`: Số lượng phải lớn hơn 0
- `userInfo[msg.sender].amount >= _amount`: Người dùng phải có đủ token đã stake

### getReward

```solidity
function getReward() external nonReentrant
```

Nhận phần thưởng đã tích lũy.

### setRewardRate

```solidity
function setRewardRate(uint256 _rewardRate) external onlyOwner
```

Cập nhật tỷ lệ phần thưởng.

#### Tham số

- `_rewardRate`: Tỷ lệ phần thưởng mới

#### Yêu cầu

- Chỉ chủ sở hữu mới có thể gọi

### getUserStakingInfo

```solidity
function getUserStakingInfo(address _user) external view returns (
    uint256 amount,
    uint256 pendingRewards,
    uint256 timeUntilUnlock,
    uint256 totalRewardsClaimed
)
```

Lấy thông tin staking của người dùng.

#### Tham số

- `_user`: Địa chỉ người dùng

#### Trả về

- `amount`: Số lượng token đã stake
- `pendingRewards`: Phần thưởng đang chờ
- `timeUntilUnlock`: Thời gian còn lại đến khi mở khóa (0 nếu đã mở khóa)
- `totalRewardsClaimed`: Tổng phần thưởng đã nhận

## Ví dụ sử dụng

### Khởi tạo hợp đồng staking

```javascript
const VNDStaking = await ethers.getContractFactory("VNDStaking");
const rewardRate = ethers.parseEther("0.0001"); // 0.0001 token mỗi giây
const vndStaking = await VNDStaking.deploy(vndToken.address, rewardRate, owner.address);
```

### Stake token

```javascript
// Phê duyệt cho hợp đồng staking sử dụng token
await vndToken.approve(vndStaking.address, ethers.parseEther("1000"));

// Stake 1000 token
await vndStaking.stake(ethers.parseEther("1000"));
```

### Rút token

```javascript
// Rút 500 token
await vndStaking.withdraw(ethers.parseEther("500"));
```

### Nhận phần thưởng

```javascript
// Nhận phần thưởng đã tích lũy
await vndStaking.getReward();
```

### Kiểm tra thông tin staking

```javascript
const stakingInfo = await vndStaking.getUserStakingInfo(userAddress);
console.log("Số lượng đã stake:", ethers.formatEther(stakingInfo.amount));
console.log("Phần thưởng đang chờ:", ethers.formatEther(stakingInfo.pendingRewards));
console.log("Thời gian còn lại đến khi mở khóa:", stakingInfo.timeUntilUnlock.toString());
console.log("Tổng phần thưởng đã nhận:", ethers.formatEther(stakingInfo.totalRewardsClaimed));
```

## Cơ chế phần thưởng

VNDStaking sử dụng cơ chế phần thưởng dựa trên thời gian và số lượng token đã stake:

1. Phần thưởng được tích lũy theo thời gian với tỷ lệ `rewardRate` token mỗi giây
2. Phần thưởng được phân phối tỷ lệ với số lượng token đã stake
3. Phần thưởng được cập nhật mỗi khi có thay đổi trong số dư stake hoặc khi người dùng nhận phần thưởng

## Cơ chế phí rút sớm

Nếu người dùng rút token trước khi kết thúc thời gian stake tối thiểu (30 ngày), một khoản phí 10% sẽ được áp dụng:

1. Phí = Số lượng rút * 10%
2. Người dùng nhận được: Số lượng rút - Phí

## Bảo mật

VNDStaking được phát triển với các biện pháp bảo mật sau:

1. Sử dụng `ReentrancyGuard` để ngăn chặn tấn công tái nhập
2. Sử dụng `SafeERC20` để xử lý an toàn các giao dịch token
3. Kiểm tra điều kiện trước khi thực hiện các thao tác quan trọng
4. Kiểm soát quyền truy cập thông qua Ownable
