# VNDVesting - Tài liệu kỹ thuật

## Giới thiệu

VNDVesting là hợp đồng thông minh quản lý việc giải ngân token VND theo thời gian. Hợp đồng này cho phép tạo nhiều lịch trình vesting khác nhau cho các đối tượng thụ hưởng khác nhau.

## Kế thừa

VNDVesting kế thừa từ các hợp đồng sau:

- `Ownable`: Quản lý quyền sở hữu
- `ReentrancyGuard`: Bảo vệ chống tấn công tái nhập (reentrancy)

## Thư viện

VNDVesting sử dụng thư viện sau:

- `SafeERC20`: Xử lý an toàn các giao dịch ERC-20

## Thuộc tính

| Tên | Kiểu dữ liệu | Mô tả |
|-----|--------------|-------|
| `token` | `IERC20` | Token được vesting |
| `vestingSchedules` | `mapping(bytes32 => VestingSchedule)` | Lịch trình vesting theo ID |
| `holdersVestingScheduleIds` | `mapping(address => bytes32[])` | ID lịch trình vesting theo địa chỉ thụ hưởng |
| `vestingSchedulesTotalAmount` | `uint256` | Tổng số token trong tất cả lịch trình vesting |
| `vestingSchedulesCount` | `uint256` | Tổng số lịch trình vesting |

## Cấu trúc

### VestingSchedule

```solidity
struct VestingSchedule {
    bool initialized;             // Đã khởi tạo hay chưa
    address beneficiary;          // Địa chỉ thụ hưởng
    uint256 cliff;                // Thời gian cliff (giây)
    uint256 start;                // Thời điểm bắt đầu
    uint256 duration;             // Thời gian vesting (giây)
    uint256 slicePeriodSeconds;   // Thời gian mỗi kỳ giải ngân (giây)
    uint256 amountTotal;          // Tổng số token
    uint256 released;             // Số token đã giải ngân
    bool revocable;               // Có thể thu hồi hay không
    bool revoked;                 // Đã bị thu hồi hay chưa
}
```

## Sự kiện

| Tên | Tham số | Mô tả |
|-----|---------|-------|
| `VestingScheduleCreated` | `bytes32 indexed scheduleId, address indexed beneficiary, uint256 amount` | Khi tạo lịch trình vesting mới |
| `VestingScheduleReleased` | `bytes32 indexed scheduleId, address indexed beneficiary, uint256 amount` | Khi giải ngân token |
| `VestingScheduleRevoked` | `bytes32 indexed scheduleId, address indexed beneficiary, uint256 amount` | Khi thu hồi lịch trình vesting |

## Constructor

```solidity
constructor(
    IERC20 _token,
    address initialOwner
) Ownable(initialOwner)
```

### Tham số

- `_token`: Token được vesting
- `initialOwner`: Địa chỉ chủ sở hữu ban đầu

### Yêu cầu

- `address(_token) != address(0)`: Địa chỉ token không được là địa chỉ 0

## Phương thức

### createVestingSchedule

```solidity
function createVestingSchedule(
    address _beneficiary,
    uint256 _start,
    uint256 _cliff,
    uint256 _duration,
    uint256 _slicePeriodSeconds,
    uint256 _amount,
    bool _revocable
) external onlyOwner
```

Tạo lịch trình vesting mới.

#### Tham số

- `_beneficiary`: Địa chỉ thụ hưởng
- `_start`: Thời điểm bắt đầu
- `_cliff`: Thời gian cliff (giây)
- `_duration`: Thời gian vesting (giây)
- `_slicePeriodSeconds`: Thời gian mỗi kỳ giải ngân (giây)
- `_amount`: Số lượng token
- `_revocable`: Có thể thu hồi hay không

#### Yêu cầu

- Chỉ chủ sở hữu mới có thể gọi
- `_duration > 0`: Thời gian vesting phải lớn hơn 0
- `_amount > 0`: Số lượng token phải lớn hơn 0
- `_slicePeriodSeconds > 0`: Thời gian mỗi kỳ giải ngân phải lớn hơn 0
- `_duration >= _cliff`: Thời gian vesting phải lớn hơn hoặc bằng thời gian cliff
- Hợp đồng phải có đủ token để tạo lịch trình vesting

### computeVestingScheduleId

```solidity
function computeVestingScheduleId(address _beneficiary, uint256 _index) public pure returns (bytes32)
```

Tính toán ID của lịch trình vesting.

#### Tham số

- `_beneficiary`: Địa chỉ thụ hưởng
- `_index`: Chỉ số của lịch trình vesting

#### Trả về

- ID của lịch trình vesting

### computeReleasableAmount

```solidity
function computeReleasableAmount(bytes32 _scheduleId) public view returns (uint256)
```

Tính toán số lượng token có thể giải ngân cho một lịch trình vesting.

#### Tham số

- `_scheduleId`: ID của lịch trình vesting

#### Trả về

- Số lượng token có thể giải ngân

#### Yêu cầu

- Lịch trình vesting phải tồn tại

### release

```solidity
function release(bytes32 _scheduleId) external nonReentrant
```

Giải ngân token cho người thụ hưởng.

#### Tham số

- `_scheduleId`: ID của lịch trình vesting

#### Yêu cầu

- Lịch trình vesting phải tồn tại
- Người gọi phải là người thụ hưởng
- Phải có token có thể giải ngân

### revoke

```solidity
function revoke(bytes32 _scheduleId) external onlyOwner
```

Thu hồi lịch trình vesting.

#### Tham số

- `_scheduleId`: ID của lịch trình vesting

#### Yêu cầu

- Chỉ chủ sở hữu mới có thể gọi
- Lịch trình vesting phải tồn tại
- Lịch trình vesting phải có thể thu hồi
- Lịch trình vesting chưa bị thu hồi

### getVestingSchedule

```solidity
function getVestingSchedule(bytes32 _scheduleId) external view returns (VestingSchedule memory)
```

Lấy thông tin lịch trình vesting.

#### Tham số

- `_scheduleId`: ID của lịch trình vesting

#### Trả về

- Thông tin lịch trình vesting

### getVestingSchedulesForBeneficiary

```solidity
function getVestingSchedulesForBeneficiary(address _beneficiary) external view returns (bytes32[] memory)
```

Lấy danh sách ID lịch trình vesting của một người thụ hưởng.

#### Tham số

- `_beneficiary`: Địa chỉ thụ hưởng

#### Trả về

- Danh sách ID lịch trình vesting

### getVestingSchedulesCountForBeneficiary

```solidity
function getVestingSchedulesCountForBeneficiary(address _beneficiary) external view returns (uint256)
```

Lấy số lượng lịch trình vesting của một người thụ hưởng.

#### Tham số

- `_beneficiary`: Địa chỉ thụ hưởng

#### Trả về

- Số lượng lịch trình vesting

### withdraw

```solidity
function withdraw(uint256 _amount) external onlyOwner
```

Rút token từ hợp đồng.

#### Tham số

- `_amount`: Số lượng token cần rút

#### Yêu cầu

- Chỉ chủ sở hữu mới có thể gọi
- `_amount <= getWithdrawableAmount()`: Số lượng không được vượt quá số có thể rút

### getWithdrawableAmount

```solidity
function getWithdrawableAmount() public view returns (uint256)
```

Lấy số lượng token có thể rút.

#### Trả về

- Số lượng token có thể rút

## Ví dụ sử dụng

### Khởi tạo hợp đồng vesting

```javascript
const VNDVesting = await ethers.getContractFactory("VNDVesting");
const vndVesting = await VNDVesting.deploy(vndToken.address, owner.address);
```

### Chuyển token vào hợp đồng vesting

```javascript
// Chuyển 1 triệu token vào hợp đồng vesting
await vndToken.transfer(vndVesting.address, ethers.parseEther("1000000"));
```

### Tạo lịch trình vesting

```javascript
const beneficiary = "0x1234..."; // Địa chỉ thụ hưởng
const start = Math.floor(Date.now() / 1000); // Thời điểm hiện tại
const cliff = 6 * 30 * 24 * 60 * 60; // 6 tháng
const duration = 2 * 365 * 24 * 60 * 60; // 2 năm
const slicePeriodSeconds = 30 * 24 * 60 * 60; // 30 ngày
const amount = ethers.parseEther("100000"); // 100,000 token
const revocable = true; // Có thể thu hồi

await vndVesting.createVestingSchedule(
  beneficiary,
  start,
  cliff,
  duration,
  slicePeriodSeconds,
  amount,
  revocable
);
```

### Lấy ID lịch trình vesting

```javascript
const scheduleIds = await vndVesting.getVestingSchedulesForBeneficiary(beneficiary);
const scheduleId = scheduleIds[0]; // ID của lịch trình vesting đầu tiên
```

### Tính toán số lượng token có thể giải ngân

```javascript
const releasable = await vndVesting.computeReleasableAmount(scheduleId);
console.log("Số lượng token có thể giải ngân:", ethers.formatEther(releasable));
```

### Giải ngân token

```javascript
// Gọi từ địa chỉ thụ hưởng
await vndVesting.connect(beneficiaryWallet).release(scheduleId);
```

### Thu hồi lịch trình vesting

```javascript
// Chỉ chủ sở hữu mới có thể gọi
await vndVesting.revoke(scheduleId);
```

## Cơ chế vesting

VNDVesting sử dụng cơ chế vesting dựa trên thời gian:

1. **Cliff**: Thời gian tối thiểu trước khi bất kỳ token nào được giải ngân
2. **Duration**: Tổng thời gian vesting
3. **Slice Period**: Thời gian giữa các kỳ giải ngân

Số lượng token được giải ngân tại một thời điểm được tính như sau:
- Trước cliff: 0 token
- Sau cliff và trước kết thúc duration: (Thời gian đã trôi qua / Tổng thời gian) * Tổng số token
- Sau kết thúc duration: Toàn bộ số token còn lại

## Bảo mật

VNDVesting được phát triển với các biện pháp bảo mật sau:

1. Sử dụng `ReentrancyGuard` để ngăn chặn tấn công tái nhập
2. Sử dụng `SafeERC20` để xử lý an toàn các giao dịch token
3. Kiểm tra điều kiện trước khi thực hiện các thao tác quan trọng
4. Kiểm soát quyền truy cập thông qua Ownable
5. Tách biệt token đã được phân bổ cho vesting và token có thể rút
