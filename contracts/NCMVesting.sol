// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title NCMVesting
 * @dev A vesting contract for NCM Token that allows tokens to be released over time.
 * Supports multiple vesting schedules for different beneficiaries.
 */
contract NCMVesting is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    // The token being vested
    IERC20 public token;

    // Vesting schedule structure
    struct VestingSchedule {
        bool initialized;
        address beneficiary;
        uint256 cliff;
        uint256 start;
        uint256 duration;
        uint256 slicePeriodSeconds;
        uint256 amountTotal;
        uint256 released;
        bool revocable;
        bool revoked;
    }

    // Vesting schedules
    mapping(bytes32 => VestingSchedule) public vestingSchedules;
    
    // Vesting schedule IDs for a beneficiary
    mapping(address => bytes32[]) public holdersVestingScheduleIds;
    
    // Total amount of vesting schedules
    uint256 public vestingSchedulesTotalAmount;
    
    // Total count of vesting schedules
    uint256 public vestingSchedulesCount;

    // Events
    event VestingScheduleCreated(bytes32 indexed scheduleId, address indexed beneficiary, uint256 amount);
    event VestingScheduleReleased(bytes32 indexed scheduleId, address indexed beneficiary, uint256 amount);
    event VestingScheduleRevoked(bytes32 indexed scheduleId, address indexed beneficiary, uint256 amount);

    /**
     * @dev Constructor
     * @param _token The token that will be vested
     * @param initialOwner The initial owner of the contract
     */
    constructor(
        IERC20 _token,
        address initialOwner
    ) Ownable(initialOwner) {
        require(address(_token) != address(0), "NCMVesting: token cannot be zero address");
        token = _token;
    }

    /**
     * @dev Creates a new vesting schedule
     * @param _beneficiary The address that will receive the tokens
     * @param _start The start time of the vesting
     * @param _cliff The cliff period in seconds
     * @param _duration The duration of the vesting in seconds
     * @param _slicePeriodSeconds The period for each slice release
     * @param _amount The amount of tokens to be vested
     * @param _revocable Whether the vesting is revocable or not
     */
    function createVestingSchedule(
        address _beneficiary,
        uint256 _start,
        uint256 _cliff,
        uint256 _duration,
        uint256 _slicePeriodSeconds,
        uint256 _amount,
        bool _revocable
    ) external onlyOwner {
        require(_duration > 0, "NCMVesting: duration must be > 0");
        require(_amount > 0, "NCMVesting: amount must be > 0");
        require(_slicePeriodSeconds > 0, "NCMVesting: slicePeriodSeconds must be > 0");
        require(_duration >= _cliff, "NCMVesting: duration must be >= cliff");
        
        uint256 contractBalance = token.balanceOf(address(this));
        require(contractBalance >= vestingSchedulesTotalAmount + _amount, "NCMVesting: insufficient token balance");
        
        bytes32 scheduleId = computeVestingScheduleId(_beneficiary, vestingSchedulesCount);
        
        vestingSchedules[scheduleId] = VestingSchedule(
            true,
            _beneficiary,
            _cliff,
            _start,
            _duration,
            _slicePeriodSeconds,
            _amount,
            0,
            _revocable,
            false
        );
        
        vestingSchedulesTotalAmount += _amount;
        vestingSchedulesCount++;
        
        holdersVestingScheduleIds[_beneficiary].push(scheduleId);
        
        emit VestingScheduleCreated(scheduleId, _beneficiary, _amount);
    }

    /**
     * @dev Computes the vesting schedule ID
     * @param _beneficiary The address of the beneficiary
     * @param _index The index of the vesting schedule
     * @return The vesting schedule ID
     */
    function computeVestingScheduleId(address _beneficiary, uint256 _index) public pure returns (bytes32) {
        return keccak256(abi.encodePacked(_beneficiary, _index));
    }

    /**
     * @dev Computes the releasable amount for a vesting schedule
     * @param _scheduleId The ID of the vesting schedule
     * @return The releasable amount
     */
    function computeReleasableAmount(bytes32 _scheduleId) public view returns (uint256) {
        VestingSchedule storage schedule = vestingSchedules[_scheduleId];
        require(schedule.initialized, "NCMVesting: vesting schedule does not exist");
        
        if (schedule.revoked) {
            return 0;
        }
        
        if (block.timestamp < schedule.start + schedule.cliff) {
            return 0;
        }
        
        if (block.timestamp >= schedule.start + schedule.duration) {
            return schedule.amountTotal - schedule.released;
        }
        
        uint256 timeFromStart = block.timestamp - schedule.start;
        uint256 secondsPerSlice = schedule.slicePeriodSeconds;
        uint256 vestedSlicePeriods = timeFromStart / secondsPerSlice;
        uint256 vestedSeconds = vestedSlicePeriods * secondsPerSlice;
        uint256 vestedAmount = (schedule.amountTotal * vestedSeconds) / schedule.duration;
        
        return vestedAmount - schedule.released;
    }

    /**
     * @dev Releases vested tokens
     * @param _scheduleId The ID of the vesting schedule
     */
    function release(bytes32 _scheduleId) external nonReentrant {
        VestingSchedule storage schedule = vestingSchedules[_scheduleId];
        require(schedule.initialized, "NCMVesting: vesting schedule does not exist");
        require(msg.sender == schedule.beneficiary, "NCMVesting: only beneficiary can release");
        
        uint256 releasable = computeReleasableAmount(_scheduleId);
        require(releasable > 0, "NCMVesting: no tokens are due");
        
        schedule.released += releasable;
        vestingSchedulesTotalAmount -= releasable;
        
        token.safeTransfer(schedule.beneficiary, releasable);
        
        emit VestingScheduleReleased(_scheduleId, schedule.beneficiary, releasable);
    }

    /**
     * @dev Revokes a vesting schedule
     * @param _scheduleId The ID of the vesting schedule
     */
    function revoke(bytes32 _scheduleId) external onlyOwner {
        VestingSchedule storage schedule = vestingSchedules[_scheduleId];
        require(schedule.initialized, "NCMVesting: vesting schedule does not exist");
        require(schedule.revocable, "NCMVesting: vesting schedule is not revocable");
        require(!schedule.revoked, "NCMVesting: vesting schedule already revoked");
        
        uint256 releasable = computeReleasableAmount(_scheduleId);
        
        if (releasable > 0) {
            schedule.released += releasable;
            token.safeTransfer(schedule.beneficiary, releasable);
            emit VestingScheduleReleased(_scheduleId, schedule.beneficiary, releasable);
        }
        
        uint256 unreleased = schedule.amountTotal - schedule.released;
        vestingSchedulesTotalAmount -= unreleased;
        
        schedule.revoked = true;
        
        emit VestingScheduleRevoked(_scheduleId, schedule.beneficiary, unreleased);
    }

    /**
     * @dev Gets the vesting schedule info
     * @param _scheduleId The ID of the vesting schedule
     * @return The vesting schedule info
     */
    function getVestingSchedule(bytes32 _scheduleId) external view returns (VestingSchedule memory) {
        return vestingSchedules[_scheduleId];
    }

    /**
     * @dev Gets the vesting schedule IDs for a beneficiary
     * @param _beneficiary The address of the beneficiary
     * @return The vesting schedule IDs
     */
    function getVestingSchedulesForBeneficiary(address _beneficiary) external view returns (bytes32[] memory) {
        return holdersVestingScheduleIds[_beneficiary];
    }

    /**
     * @dev Gets the vesting schedule count for a beneficiary
     * @param _beneficiary The address of the beneficiary
     * @return The vesting schedule count
     */
    function getVestingSchedulesCountForBeneficiary(address _beneficiary) external view returns (uint256) {
        return holdersVestingScheduleIds[_beneficiary].length;
    }

    /**
     * @dev Withdraws tokens from the contract
     * @param _amount The amount of tokens to withdraw
     */
    function withdraw(uint256 _amount) external onlyOwner {
        require(_amount <= getWithdrawableAmount(), "NCMVesting: not enough withdrawable funds");
        token.safeTransfer(owner(), _amount);
    }

    /**
     * @dev Gets the withdrawable amount
     * @return The withdrawable amount
     */
    function getWithdrawableAmount() public view returns (uint256) {
        return token.balanceOf(address(this)) - vestingSchedulesTotalAmount;
    }
}
