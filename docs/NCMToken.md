# NCMToken - Tài liệu kỹ thuật

## Giới thiệu

NCMToken là hợp đồng thông minh tuân theo chuẩn ERC-20 với các tính năng bổ sung như burning, minting, pausing và permit. Hợp đồng này được phát triển dựa trên thư viện OpenZeppelin để đảm bảo tính bảo mật và tuân thủ các tiêu chuẩn.

## Kế thừa

NCMToken kế thừa từ các hợp đồng sau:

- `ERC20`: Triển khai chuẩn ERC-20 cơ bản
- `ERC20Burnable`: Cho phép đốt token
- `ERC20Pausable`: Cho phép tạm dừng giao dịch
- `Ownable`: Quản lý quyền sở hữu
- `ERC20Permit`: Cho phép phê duyệt không cần giao dịch (gasless approval)

## Thuộc tính

| Tên | Kiểu dữ liệu | Mô tả |
|-----|--------------|-------|
| `_cap` | `uint256` | Giới hạn tổng cung tối đa |

## Sự kiện

NCMToken sử dụng các sự kiện từ các hợp đồng cơ sở:

- `Transfer`: Khi token được chuyển
- `Approval`: Khi phê duyệt được cấp
- `Paused`: Khi hợp đồng bị tạm dừng
- `Unpaused`: Khi hợp đồng được tiếp tục

## Constructor

```solidity
constructor(
    address initialOwner,
    uint256 initialSupply,
    uint256 tokenCap
) 
    ERC20("NCM Digital Token", "NCM") 
    Ownable(initialOwner)
    ERC20Permit("NCM Digital Token")
```

### Tham số

- `initialOwner`: Địa chỉ chủ sở hữu ban đầu
- `initialSupply`: Tổng cung ban đầu
- `tokenCap`: Giới hạn tổng cung tối đa

### Yêu cầu

- `tokenCap > 0`: Giới hạn tổng cung phải lớn hơn 0
- `initialSupply <= tokenCap`: Tổng cung ban đầu không được vượt quá giới hạn

## Phương thức

### cap

```solidity
function cap() public view returns (uint256)
```

Trả về giới hạn tổng cung tối đa.

### mint

```solidity
function mint(address to, uint256 amount) public onlyOwner
```

Tạo thêm token và gửi đến địa chỉ được chỉ định.

#### Tham số

- `to`: Địa chỉ nhận token
- `amount`: Số lượng token cần tạo

#### Yêu cầu

- Chỉ chủ sở hữu mới có thể gọi
- Tổng cung sau khi tạo thêm không được vượt quá giới hạn

### pause

```solidity
function pause() public onlyOwner
```

Tạm dừng tất cả giao dịch token.

#### Yêu cầu

- Chỉ chủ sở hữu mới có thể gọi

### unpause

```solidity
function unpause() public onlyOwner
```

Tiếp tục giao dịch token sau khi tạm dừng.

#### Yêu cầu

- Chỉ chủ sở hữu mới có thể gọi

### _update (internal)

```solidity
function _update(address from, address to, uint256 value) internal override
```

Hook được gọi trước mỗi lần chuyển token.

#### Tham số

- `from`: Địa chỉ gửi
- `to`: Địa chỉ nhận
- `value`: Số lượng token

## Ví dụ sử dụng

### Khởi tạo token

```javascript
const NCMToken = await ethers.getContractFactory("NCMToken");
const initialSupply = ethers.parseEther("100000000"); // 100 million
const tokenCap = ethers.parseEther("1000000000"); // 1 billion
const vndToken = await NCMToken.deploy(owner.address, initialSupply, tokenCap);
```

### Chuyển token

```javascript
// Chuyển 100 token đến địa chỉ người nhận
await vndToken.transfer(recipientAddress, ethers.parseEther("100"));
```

### Tạo thêm token

```javascript
// Chỉ chủ sở hữu mới có thể gọi
await vndToken.mint(recipientAddress, ethers.parseEther("1000"));
```

### Đốt token

```javascript
// Đốt 50 token từ tài khoản của người gọi
await vndToken.burn(ethers.parseEther("50"));
```

### Tạm dừng giao dịch

```javascript
// Chỉ chủ sở hữu mới có thể gọi
await vndToken.pause();
```

### Tiếp tục giao dịch

```javascript
// Chỉ chủ sở hữu mới có thể gọi
await vndToken.unpause();
```

## Bảo mật

NCMToken được phát triển với các biện pháp bảo mật sau:

1. Sử dụng thư viện OpenZeppelin đã được kiểm toán
2. Kiểm tra giới hạn tổng cung khi tạo thêm token
3. Kiểm soát quyền truy cập thông qua Ownable
4. Khả năng tạm dừng trong trường hợp khẩn cấp

## Giới hạn

1. Chỉ chủ sở hữu mới có thể tạo thêm token
2. Chỉ chủ sở hữu mới có thể tạm dừng/tiếp tục giao dịch
3. Tổng cung không thể vượt quá giới hạn đã đặt
