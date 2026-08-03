// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title NCMStaking
 * @dev A staking contract for NCM Token that allows users to stake their tokens and earn rewards.
 */
contract NCMStaking is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    // The token being staked
    IERC20 public stakingToken;
    
    // The reward rate per second
    uint256 public rewardRate;
    
    // The last time rewards were updated
    uint256 public lastUpdateTime;
    
    // The reward per token stored
    uint256 public rewardPerTokenStored;
    
    // User staking data
    struct UserInfo {
        uint256 amount;           // How many tokens the user has staked
        uint256 rewardDebt;       // Reward debt
        uint256 lastStakeTime;    // Last time user staked
        uint256 totalRewardsClaimed; // Total rewards claimed
    }
    
    // Minimum staking period in seconds (30 days)
    uint256 public constant MINIMUM_STAKING_PERIOD = 30 days;
    
    // Early withdrawal fee (10%)
    uint256 public constant EARLY_WITHDRAWAL_FEE = 1000; // 10% = 1000 / 10000
    uint256 public constant FEE_DENOMINATOR = 10000;
    
    // User info mapping
    mapping(address => UserInfo) public userInfo;
    
    // Total staked tokens
    uint256 public totalStaked;
    
    // Events
    event Staked(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount);
    event RewardPaid(address indexed user, uint256 reward);
    event EarlyWithdrawalFee(address indexed user, uint256 amount);
    
    /**
     * @dev Constructor
     * @param _stakingToken The token that will be staked
     * @param _rewardRate The reward rate per second
     * @param initialOwner The initial owner of the contract
     */
    constructor(
        IERC20 _stakingToken,
        uint256 _rewardRate,
        address initialOwner
    ) Ownable(initialOwner) {
        stakingToken = _stakingToken;
        rewardRate = _rewardRate;
        lastUpdateTime = block.timestamp;
    }
    
    /**
     * @dev Updates the reward for a user
     * @param _user The user to update rewards for
     */
    function updateReward(address _user) internal {
        rewardPerTokenStored = rewardPerToken();
        lastUpdateTime = block.timestamp;
        
        if (_user != address(0)) {
            userInfo[_user].rewardDebt = earned(_user);
        }
    }
    
    /**
     * @dev Calculates the reward per token
     * @return The reward per token
     */
    function rewardPerToken() public view returns (uint256) {
        if (totalStaked == 0) {
            return rewardPerTokenStored;
        }
        
        return rewardPerTokenStored + (
            ((block.timestamp - lastUpdateTime) * rewardRate * 1e18) / totalStaked
        );
    }
    
    /**
     * @dev Calculates the earned rewards for a user
     * @param _user The user to calculate rewards for
     * @return The earned rewards
     */
    function earned(address _user) public view returns (uint256) {
        return (
            (userInfo[_user].amount * (rewardPerToken() - rewardPerTokenStored)) / 1e18
        ) + userInfo[_user].rewardDebt;
    }
    
    /**
     * @dev Stakes tokens
     * @param _amount The amount of tokens to stake
     */
    function stake(uint256 _amount) external nonReentrant {
        require(_amount > 0, "Cannot stake 0");
        
        updateReward(msg.sender);
        
        stakingToken.safeTransferFrom(msg.sender, address(this), _amount);
        
        userInfo[msg.sender].amount += _amount;
        userInfo[msg.sender].lastStakeTime = block.timestamp;
        totalStaked += _amount;
        
        emit Staked(msg.sender, _amount);
    }
    
    /**
     * @dev Withdraws staked tokens
     * @param _amount The amount of tokens to withdraw
     */
    function withdraw(uint256 _amount) external nonReentrant {
        require(_amount > 0, "Cannot withdraw 0");
        require(userInfo[msg.sender].amount >= _amount, "Not enough staked");
        
        updateReward(msg.sender);
        
        uint256 amountToTransfer = _amount;
        
        // Check if early withdrawal
        if (block.timestamp < userInfo[msg.sender].lastStakeTime + MINIMUM_STAKING_PERIOD) {
            uint256 fee = (_amount * EARLY_WITHDRAWAL_FEE) / FEE_DENOMINATOR;
            amountToTransfer = _amount - fee;
            emit EarlyWithdrawalFee(msg.sender, fee);
        }
        
        userInfo[msg.sender].amount -= _amount;
        totalStaked -= _amount;
        
        stakingToken.safeTransfer(msg.sender, amountToTransfer);
        
        emit Withdrawn(msg.sender, _amount);
    }
    
    /**
     * @dev Claims rewards
     */
    function getReward() external nonReentrant {
        updateReward(msg.sender);
        
        uint256 reward = userInfo[msg.sender].rewardDebt;
        
        if (reward > 0) {
            userInfo[msg.sender].rewardDebt = 0;
            userInfo[msg.sender].totalRewardsClaimed += reward;
            
            stakingToken.safeTransfer(msg.sender, reward);
            
            emit RewardPaid(msg.sender, reward);
        }
    }
    
    /**
     * @dev Updates the reward rate
     * @param _rewardRate The new reward rate
     */
    function setRewardRate(uint256 _rewardRate) external onlyOwner {
        updateReward(address(0));
        rewardRate = _rewardRate;
    }
    
    /**
     * @dev Gets the staking info for a user
     * @param _user The user to get info for
     * @return amount The amount staked
     * @return pendingRewards The pending rewards
     * @return timeUntilUnlock The time until unlock (0 if already unlocked)
     * @return totalRewardsClaimed Total rewards claimed
     */
    function getUserStakingInfo(address _user) external view returns (
        uint256 amount,
        uint256 pendingRewards,
        uint256 timeUntilUnlock,
        uint256 totalRewardsClaimed
    ) {
        UserInfo storage user = userInfo[_user];
        
        amount = user.amount;
        pendingRewards = earned(_user);
        
        uint256 unlockTime = user.lastStakeTime + MINIMUM_STAKING_PERIOD;
        timeUntilUnlock = block.timestamp >= unlockTime ? 0 : unlockTime - block.timestamp;
        
        totalRewardsClaimed = user.totalRewardsClaimed;
    }
}
