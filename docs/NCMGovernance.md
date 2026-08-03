# VNDGovernance - Tài liệu kỹ thuật

## Giới thiệu

VNDGovernance là hợp đồng thông minh quản trị phi tập trung cho VND Token. Hợp đồng này cho phép người nắm giữ token tham gia vào quá trình ra quyết định thông qua việc đề xuất và bỏ phiếu.

## Kế thừa

VNDGovernance kế thừa từ các hợp đồng sau:

- `Governor`: Cơ chế quản trị cơ bản
- `GovernorSettings`: Cấu hình cho quản trị
- `GovernorCountingSimple`: Cơ chế đếm phiếu đơn giản
- `GovernorVotes`: Sử dụng token để bỏ phiếu
- `GovernorVotesQuorumFraction`: Yêu cầu số phiếu tối thiểu
- `GovernorTimelockControl`: Thêm độ trễ cho các hành động quản trị

## Constructor

```solidity
constructor(
    IVotes _token,
    TimelockController _timelock
)
    Governor("VND Governance")
    GovernorSettings(
        7200, /* 1 day voting delay */
        50400, /* 1 week voting period */
        100e18 /* 100 tokens proposal threshold */
    )
    GovernorVotes(_token)
    GovernorVotesQuorumFraction(4) /* 4% quorum */
    GovernorTimelockControl(_timelock)
```

### Tham số

- `_token`: Token được sử dụng để bỏ phiếu
- `_timelock`: Bộ điều khiển timelock

## Cấu hình

- **Tên**: VND Governance
- **Độ trễ bỏ phiếu**: 7200 block (khoảng 1 ngày)
- **Thời gian bỏ phiếu**: 50400 block (khoảng 1 tuần)
- **Ngưỡng đề xuất**: 100 token
- **Số phiếu tối thiểu**: 4% tổng cung

## Phương thức

### votingDelay

```solidity
function votingDelay() public view override returns (uint256)
```

Trả về độ trễ bỏ phiếu tính bằng block.

#### Trả về

- Độ trễ bỏ phiếu

### votingPeriod

```solidity
function votingPeriod() public view override returns (uint256)
```

Trả về thời gian bỏ phiếu tính bằng block.

#### Trả về

- Thời gian bỏ phiếu

### proposalThreshold

```solidity
function proposalThreshold() public view override returns (uint256)
```

Trả về số lượng token tối thiểu cần có để tạo đề xuất.

#### Trả về

- Ngưỡng đề xuất

### quorum

```solidity
function quorum(uint256 blockNumber) public view override returns (uint256)
```

Trả về số lượng phiếu tối thiểu cần thiết để một đề xuất có hiệu lực.

#### Tham số

- `blockNumber`: Số block

#### Trả về

- Số phiếu tối thiểu

### state

```solidity
function state(uint256 proposalId) public view override returns (ProposalState)
```

Trả về trạng thái của một đề xuất.

#### Tham số

- `proposalId`: ID của đề xuất

#### Trả về

- Trạng thái của đề xuất

### propose

```solidity
function propose(
    address[] memory targets,
    uint256[] memory values,
    bytes[] memory calldatas,
    string memory description
) public override returns (uint256)
```

Tạo một đề xuất mới.

#### Tham số

- `targets`: Danh sách địa chỉ mục tiêu
- `values`: Danh sách giá trị ETH
- `calldatas`: Danh sách dữ liệu gọi
- `description`: Mô tả đề xuất

#### Trả về

- ID của đề xuất

### proposalNeedsQueuing

```solidity
function proposalNeedsQueuing(uint256 proposalId) public view override returns (bool)
```

Kiểm tra xem một đề xuất có cần được đưa vào hàng đợi không.

#### Tham số

- `proposalId`: ID của đề xuất

#### Trả về

- `true` nếu đề xuất cần được đưa vào hàng đợi, ngược lại là `false`

### _execute

```solidity
function _execute(
    uint256 proposalId,
    address[] memory targets,
    uint256[] memory values,
    bytes[] memory calldatas,
    bytes32 descriptionHash
) internal override
```

Thực thi một đề xuất.

#### Tham số

- `proposalId`: ID của đề xuất
- `targets`: Danh sách địa chỉ mục tiêu
- `values`: Danh sách giá trị ETH
- `calldatas`: Danh sách dữ liệu gọi
- `descriptionHash`: Hash của mô tả

### _cancel

```solidity
function _cancel(
    address[] memory targets,
    uint256[] memory values,
    bytes[] memory calldatas,
    bytes32 descriptionHash
) internal override returns (uint256)
```

Hủy một đề xuất.

#### Tham số

- `targets`: Danh sách địa chỉ mục tiêu
- `values`: Danh sách giá trị ETH
- `calldatas`: Danh sách dữ liệu gọi
- `descriptionHash`: Hash của mô tả

#### Trả về

- ID của đề xuất đã hủy

### _executor

```solidity
function _executor() internal view override returns (address)
```

Trả về địa chỉ thực thi đề xuất.

#### Trả về

- Địa chỉ thực thi

## Trạng thái đề xuất

Một đề xuất có thể có các trạng thái sau:

1. **Pending**: Đang chờ xử lý
2. **Active**: Đang hoạt động (có thể bỏ phiếu)
3. **Canceled**: Đã bị hủy
4. **Defeated**: Đã bị từ chối
5. **Succeeded**: Đã thành công
6. **Queued**: Đã đưa vào hàng đợi
7. **Expired**: Đã hết hạn
8. **Executed**: Đã thực thi

## Quy trình quản trị

1. **Tạo đề xuất**: Người dùng có ít nhất 100 token có thể tạo đề xuất
2. **Độ trễ bỏ phiếu**: Sau khi tạo đề xuất, có một độ trễ 1 ngày trước khi bắt đầu bỏ phiếu
3. **Bỏ phiếu**: Người dùng có thể bỏ phiếu trong thời gian 1 tuần
4. **Đếm phiếu**: Phiếu được đếm theo cơ chế đơn giản (tán thành, phản đối, bỏ phiếu trắng)
5. **Số phiếu tối thiểu**: Cần ít nhất 4% tổng cung token tham gia bỏ phiếu
6. **Thực thi**: Nếu đề xuất được thông qua, nó sẽ được đưa vào hàng đợi và thực thi sau một khoảng thời gian

## Ví dụ sử dụng

### Khởi tạo hợp đồng quản trị

```javascript
// Khởi tạo timelock
const VNDTimelock = await ethers.getContractFactory("VNDTimelock");
const minDelay = 172800; // 2 ngày
const vndTimelock = await VNDTimelock.deploy(
  minDelay,
  [],
  [],
  owner.address
);

// Khởi tạo quản trị
const VNDGovernance = await ethers.getContractFactory("VNDGovernance");
const vndGovernance = await VNDGovernance.deploy(
  vndToken.address,
  vndTimelock.address
);

// Thiết lập vai trò cho timelock
const proposerRole = await vndTimelock.PROPOSER_ROLE();
const executorRole = await vndTimelock.EXECUTOR_ROLE();
await vndTimelock.grantRole(proposerRole, vndGovernance.address);
await vndTimelock.grantRole(executorRole, vndGovernance.address);
```

### Tạo đề xuất

```javascript
// Chuẩn bị dữ liệu đề xuất
const targets = [vndToken.address];
const values = [0];
const calldatas = [
  vndToken.interface.encodeFunctionData("mint", [
    recipientAddress,
    ethers.parseEther("1000")
  ])
];
const description = "Mint 1000 VND tokens to recipient";

// Tạo đề xuất
const proposalId = await vndGovernance.propose(
  targets,
  values,
  calldatas,
  description
);
```

### Bỏ phiếu

```javascript
// Các giá trị bỏ phiếu
const VoteType = {
  Against: 0,
  For: 1,
  Abstain: 2
};

// Đợi độ trễ bỏ phiếu
await ethers.provider.send("evm_increaseTime", [7200]);
await ethers.provider.send("evm_mine");

// Bỏ phiếu
await vndGovernance.connect(voter).castVote(proposalId, VoteType.For);
```

### Thực thi đề xuất

```javascript
// Đợi kết thúc thời gian bỏ phiếu
await ethers.provider.send("evm_increaseTime", [50400]);
await ethers.provider.send("evm_mine");

// Đưa vào hàng đợi
await vndGovernance.queue(
  targets,
  values,
  calldatas,
  ethers.utils.id(description)
);

// Đợi độ trễ timelock
await ethers.provider.send("evm_increaseTime", [172800]);
await ethers.provider.send("evm_mine");

// Thực thi
await vndGovernance.execute(
  targets,
  values,
  calldatas,
  ethers.utils.id(description)
);
```

## Tích hợp với VNDTimelock

VNDGovernance tích hợp với VNDTimelock để thêm độ trễ cho các hành động quản trị:

1. Khi một đề xuất được thông qua, nó sẽ được đưa vào hàng đợi trong VNDTimelock
2. Sau một khoảng thời gian chờ (2 ngày), đề xuất có thể được thực thi
3. Điều này cho phép cộng đồng có thời gian phản ứng trước khi các thay đổi được thực hiện

## Bảo mật

VNDGovernance được phát triển với các biện pháp bảo mật sau:

1. Sử dụng thư viện OpenZeppelin đã được kiểm toán
2. Yêu cầu số phiếu tối thiểu để đảm bảo sự tham gia của cộng đồng
3. Thêm độ trễ cho các hành động quản trị thông qua timelock
4. Kiểm tra điều kiện trước khi thực hiện các thao tác quan trọng
