# VNDTimelock - Tài liệu kỹ thuật

## Giới thiệu

VNDTimelock là hợp đồng thông minh timelock cho VND Token, thêm độ trễ cho các hành động quản trị. Hợp đồng này đảm bảo rằng các thay đổi quan trọng phải chờ một khoảng thời gian trước khi được thực hiện, cho phép cộng đồng có thời gian phản ứng.

## Kế thừa

VNDTimelock kế thừa từ hợp đồng sau:

- `TimelockController`: Bộ điều khiển timelock từ thư viện OpenZeppelin

## Constructor

```solidity
constructor(
    uint256 minDelay,
    address[] memory proposers,
    address[] memory executors,
    address admin
) TimelockController(minDelay, proposers, executors, admin)
```

### Tham số

- `minDelay`: Độ trễ tối thiểu trước khi một hoạt động có thể được thực thi
- `proposers`: Danh sách địa chỉ có thể đề xuất hoạt động
- `executors`: Danh sách địa chỉ có thể thực thi hoạt động
- `admin`: Địa chỉ của quản trị viên

## Vai trò

VNDTimelock sử dụng hệ thống vai trò để quản lý quyền truy cập:

1. **TIMELOCK_ADMIN_ROLE**: Có thể cấp và thu hồi các vai trò khác
2. **PROPOSER_ROLE**: Có thể đề xuất hoạt động
3. **EXECUTOR_ROLE**: Có thể thực thi hoạt động
4. **CANCELLER_ROLE**: Có thể hủy hoạt động

## Phương thức

VNDTimelock kế thừa tất cả phương thức từ TimelockController:

### schedule

```solidity
function schedule(
    address target,
    uint256 value,
    bytes calldata data,
    bytes32 predecessor,
    bytes32 salt,
    uint256 delay
) public virtual onlyRole(PROPOSER_ROLE)
```

Lên lịch một hoạt động.

#### Tham số

- `target`: Địa chỉ mục tiêu
- `value`: Giá trị ETH
- `data`: Dữ liệu gọi
- `predecessor`: ID của hoạt động phải được thực hiện trước
- `salt`: Giá trị salt để tạo ID duy nhất
- `delay`: Độ trễ trước khi hoạt động có thể được thực thi

#### Yêu cầu

- Người gọi phải có vai trò PROPOSER_ROLE

### scheduleBatch

```solidity
function scheduleBatch(
    address[] calldata targets,
    uint256[] calldata values,
    bytes[] calldata datas,
    bytes32 predecessor,
    bytes32 salt,
    uint256 delay
) public virtual onlyRole(PROPOSER_ROLE)
```

Lên lịch nhiều hoạt động cùng lúc.

#### Tham số

- `targets`: Danh sách địa chỉ mục tiêu
- `values`: Danh sách giá trị ETH
- `datas`: Danh sách dữ liệu gọi
- `predecessor`: ID của hoạt động phải được thực hiện trước
- `salt`: Giá trị salt để tạo ID duy nhất
- `delay`: Độ trễ trước khi hoạt động có thể được thực thi

#### Yêu cầu

- Người gọi phải có vai trò PROPOSER_ROLE

### execute

```solidity
function execute(
    address target,
    uint256 value,
    bytes calldata data,
    bytes32 predecessor,
    bytes32 salt
) public payable virtual
```

Thực thi một hoạt động đã lên lịch.

#### Tham số

- `target`: Địa chỉ mục tiêu
- `value`: Giá trị ETH
- `data`: Dữ liệu gọi
- `predecessor`: ID của hoạt động phải được thực hiện trước
- `salt`: Giá trị salt để tạo ID duy nhất

#### Yêu cầu

- Hoạt động phải đã lên lịch
- Độ trễ tối thiểu phải đã trôi qua
- Hoạt động phải chưa được thực thi
- Nếu có predecessor, predecessor phải đã được thực thi
- Nếu có executors, người gọi phải có vai trò EXECUTOR_ROLE

### executeBatch

```solidity
function executeBatch(
    address[] calldata targets,
    uint256[] calldata values,
    bytes[] calldata datas,
    bytes32 predecessor,
    bytes32 salt
) public payable virtual
```

Thực thi nhiều hoạt động đã lên lịch cùng lúc.

#### Tham số

- `targets`: Danh sách địa chỉ mục tiêu
- `values`: Danh sách giá trị ETH
- `datas`: Danh sách dữ liệu gọi
- `predecessor`: ID của hoạt động phải được thực hiện trước
- `salt`: Giá trị salt để tạo ID duy nhất

#### Yêu cầu

- Hoạt động phải đã lên lịch
- Độ trễ tối thiểu phải đã trôi qua
- Hoạt động phải chưa được thực thi
- Nếu có predecessor, predecessor phải đã được thực thi
- Nếu có executors, người gọi phải có vai trò EXECUTOR_ROLE

### cancel

```solidity
function cancel(bytes32 id) public virtual onlyRole(CANCELLER_ROLE)
```

Hủy một hoạt động đã lên lịch.

#### Tham số

- `id`: ID của hoạt động

#### Yêu cầu

- Người gọi phải có vai trò CANCELLER_ROLE

## Ví dụ sử dụng

### Khởi tạo hợp đồng timelock

```javascript
const VNDTimelock = await ethers.getContractFactory("VNDTimelock");
const minDelay = 172800; // 2 ngày
const vndTimelock = await VNDTimelock.deploy(
  minDelay,
  [], // Không có proposers ban đầu
  [], // Không có executors ban đầu
  owner.address
);
```

### Thiết lập vai trò

```javascript
// Lấy ID vai trò
const proposerRole = await vndTimelock.PROPOSER_ROLE();
const executorRole = await vndTimelock.EXECUTOR_ROLE();
const adminRole = await vndTimelock.TIMELOCK_ADMIN_ROLE();

// Cấp vai trò proposer cho hợp đồng quản trị
await vndTimelock.grantRole(proposerRole, vndGovernance.address);

// Cấp vai trò executor cho hợp đồng quản trị
await vndTimelock.grantRole(executorRole, vndGovernance.address);

// Tùy chọn: Thu hồi vai trò admin từ người triển khai
// await vndTimelock.revokeRole(adminRole, owner.address);
```

### Lên lịch một hoạt động

```javascript
// Chuẩn bị dữ liệu
const target = vndToken.address;
const value = 0;
const data = vndToken.interface.encodeFunctionData("mint", [
  recipientAddress,
  ethers.parseEther("1000")
]);
const predecessor = ethers.constants.HashZero; // Không có predecessor
const salt = ethers.utils.id("mint-tokens"); // Salt duy nhất
const delay = 172800; // 2 ngày

// Lên lịch hoạt động
await vndTimelock.schedule(
  target,
  value,
  data,
  predecessor,
  salt,
  delay
);

// Tính toán ID hoạt động
const operationId = await vndTimelock.hashOperation(
  target,
  value,
  data,
  predecessor,
  salt
);
```

### Thực thi một hoạt động

```javascript
// Đợi độ trễ
await ethers.provider.send("evm_increaseTime", [172800]);
await ethers.provider.send("evm_mine");

// Thực thi hoạt động
await vndTimelock.execute(
  target,
  value,
  data,
  predecessor,
  salt
);
```

### Hủy một hoạt động

```javascript
// Hủy hoạt động
await vndTimelock.cancel(operationId);
```

## Tích hợp với VNDGovernance

VNDTimelock được tích hợp với VNDGovernance để thêm độ trễ cho các hành động quản trị:

1. VNDGovernance được cấp vai trò PROPOSER_ROLE để đề xuất hoạt động
2. VNDGovernance được cấp vai trò EXECUTOR_ROLE để thực thi hoạt động
3. Khi một đề xuất được thông qua trong VNDGovernance, nó sẽ được lên lịch trong VNDTimelock
4. Sau khi độ trễ tối thiểu (2 ngày) đã trôi qua, đề xuất có thể được thực thi

## Bảo mật

VNDTimelock được phát triển với các biện pháp bảo mật sau:

1. Sử dụng thư viện OpenZeppelin đã được kiểm toán
2. Hệ thống vai trò để quản lý quyền truy cập
3. Độ trễ tối thiểu để đảm bảo cộng đồng có thời gian phản ứng
4. Khả năng hủy hoạt động trong trường hợp khẩn cấp
