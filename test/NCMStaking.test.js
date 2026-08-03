const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("NCMStaking", function () {
  let NCMToken;
  let vndToken;
  let NCMStaking;
  let vndStaking;
  let owner;
  let addr1;
  let addr2;
  let addrs;

  const initialSupply = ethers.parseEther("100000000"); // 100 million
  const tokenCap = ethers.parseEther("1000000000"); // 1 billion
  const rewardRate = ethers.parseEther("0.0001"); // 0.0001 tokens per second
  const stakingAmount = ethers.parseEther("1000"); // 1000 tokens

  beforeEach(async function () {
    // Get the ContractFactory and Signers
    NCMToken = await ethers.getContractFactory("NCMToken");
    NCMStaking = await ethers.getContractFactory("NCMStaking");
    [owner, addr1, addr2, ...addrs] = await ethers.getSigners();

    // Deploy the token
    vndToken = await NCMToken.deploy(owner.address, initialSupply, tokenCap);

    // Deploy the staking contract
    vndStaking = await NCMStaking.deploy(
      await vndToken.getAddress(),
      rewardRate,
      owner.address
    );

    // Transfer some tokens to addr1 for testing
    await vndToken.transfer(addr1.address, stakingAmount * BigInt(10));

    // Fund the staking contract with rewards
    await vndToken.transfer(await vndStaking.getAddress(), ethers.parseEther("1000000"));
  });

  describe("Deployment", function () {
    it("Should set the right token address", async function () {
      expect(await vndStaking.stakingToken()).to.equal(await vndToken.getAddress());
    });

    it("Should set the right reward rate", async function () {
      expect(await vndStaking.rewardRate()).to.equal(rewardRate);
    });

    it("Should set the right owner", async function () {
      expect(await vndStaking.owner()).to.equal(owner.address);
    });
  });

  describe("Staking", function () {
    it("Should allow users to stake tokens", async function () {
      // Approve staking contract to spend tokens
      await vndToken.connect(addr1).approve(await vndStaking.getAddress(), stakingAmount);

      // Stake tokens
      await vndStaking.connect(addr1).stake(stakingAmount);

      // Check user's staking info
      const userInfo = await vndStaking.userInfo(addr1.address);
      expect(userInfo.amount).to.equal(stakingAmount);

      // Check total staked
      expect(await vndStaking.totalStaked()).to.equal(stakingAmount);
    });

    it("Should not allow staking 0 tokens", async function () {
      await expect(
        vndStaking.connect(addr1).stake(0)
      ).to.be.revertedWith("Cannot stake 0");
    });

    it("Should update lastStakeTime when staking", async function () {
      // Approve staking contract to spend tokens
      await vndToken.connect(addr1).approve(await vndStaking.getAddress(), stakingAmount);

      // Get current timestamp
      const blockNumBefore = await ethers.provider.getBlockNumber();
      const blockBefore = await ethers.provider.getBlock(blockNumBefore);
      const timestampBefore = blockBefore.timestamp;

      // Stake tokens
      await vndStaking.connect(addr1).stake(stakingAmount);

      // Check user's staking info
      const userInfo = await vndStaking.userInfo(addr1.address);
      expect(userInfo.lastStakeTime).to.be.at.least(timestampBefore);
    });
  });

  describe("Withdrawing", function () {
    beforeEach(async function () {
      // Approve staking contract to spend tokens
      await vndToken.connect(addr1).approve(await vndStaking.getAddress(), stakingAmount);

      // Stake tokens
      await vndStaking.connect(addr1).stake(stakingAmount);
    });

    it("Should allow users to withdraw tokens after minimum staking period", async function () {
      // Fast forward time past minimum staking period (30 days)
      await time.increase(30 * 24 * 60 * 60 + 1);

      // Get balance before withdrawal
      const balanceBefore = await vndToken.balanceOf(addr1.address);

      // Withdraw tokens
      await vndStaking.connect(addr1).withdraw(stakingAmount);

      // Check user's staking info
      const userInfo = await vndStaking.userInfo(addr1.address);
      expect(userInfo.amount).to.equal(0);

      // Check total staked
      expect(await vndStaking.totalStaked()).to.equal(0);

      // Check user received full amount
      const balanceAfter = await vndToken.balanceOf(addr1.address);
      expect(balanceAfter - balanceBefore).to.equal(stakingAmount);
    });

    it("Should apply early withdrawal fee if withdrawn before minimum staking period", async function () {
      // Get balance before withdrawal
      const balanceBefore = await vndToken.balanceOf(addr1.address);

      // Withdraw tokens (early)
      await vndStaking.connect(addr1).withdraw(stakingAmount);

      // Check user's staking info
      const userInfo = await vndStaking.userInfo(addr1.address);
      expect(userInfo.amount).to.equal(0);

      // Check total staked
      expect(await vndStaking.totalStaked()).to.equal(0);

      // Check user received amount minus fee (10%)
      const balanceAfter = await vndToken.balanceOf(addr1.address);
      const expectedAmount = stakingAmount * BigInt(9) / BigInt(10); // 90% of staked amount
      expect(balanceAfter - balanceBefore).to.equal(expectedAmount);
    });

    it("Should not allow withdrawing more than staked", async function () {
      await expect(
        vndStaking.connect(addr1).withdraw(stakingAmount + BigInt(1))
      ).to.be.revertedWith("Not enough staked");
    });

    it("Should not allow withdrawing 0 tokens", async function () {
      await expect(
        vndStaking.connect(addr1).withdraw(0)
      ).to.be.revertedWith("Cannot withdraw 0");
    });
  });

  describe("Rewards", function () {
    beforeEach(async function () {
      // Approve staking contract to spend tokens
      await vndToken.connect(addr1).approve(await vndStaking.getAddress(), stakingAmount);

      // Stake tokens
      await vndStaking.connect(addr1).stake(stakingAmount);
    });

    it("Should accumulate rewards over time", async function () {
      // Fast forward time (1 day)
      await time.increase(24 * 60 * 60);

      // Check earned rewards
      const earned = await vndStaking.earned(addr1.address);
      
      // Expected rewards: rewardRate * time
      const expectedRewards = rewardRate * BigInt(24 * 60 * 60);
      
      // Allow for small rounding differences
      expect(earned).to.be.closeTo(expectedRewards, ethers.parseEther("0.01"));
    });

    it("Should allow users to claim rewards", async function () {
      // Fast forward time (1 day)
      await time.increase(24 * 60 * 60);

      // Get earned amount
      const earned = await vndStaking.earned(addr1.address);

      // Get balance before claiming
      const balanceBefore = await vndToken.balanceOf(addr1.address);

      // Claim rewards
      await vndStaking.connect(addr1).getReward();

      // Check user received rewards
      const balanceAfter = await vndToken.balanceOf(addr1.address);
      expect(balanceAfter - balanceBefore).to.be.closeTo(earned, ethers.parseEther("0.01"));

      // Check rewards were reset
      expect(await vndStaking.earned(addr1.address)).to.equal(0);
    });

    it("Should update reward rate correctly", async function () {
      const newRewardRate = ethers.parseEther("0.0002"); // Double the reward rate
      
      await vndStaking.connect(owner).setRewardRate(newRewardRate);
      
      expect(await vndStaking.rewardRate()).to.equal(newRewardRate);
    });

    it("Should not allow non-owner to update reward rate", async function () {
      const newRewardRate = ethers.parseEther("0.0002");
      
      await expect(
        vndStaking.connect(addr1).setRewardRate(newRewardRate)
      ).to.be.revertedWithCustomError(vndStaking, "OwnableUnauthorizedAccount");
    });
  });

  describe("User Info", function () {
    beforeEach(async function () {
      // Approve staking contract to spend tokens
      await vndToken.connect(addr1).approve(await vndStaking.getAddress(), stakingAmount);

      // Stake tokens
      await vndStaking.connect(addr1).stake(stakingAmount);
    });

    it("Should return correct user staking info", async function () {
      // Fast forward time (15 days)
      await time.increase(15 * 24 * 60 * 60);

      const userInfo = await vndStaking.getUserStakingInfo(addr1.address);
      
      // Check amount
      expect(userInfo[0]).to.equal(stakingAmount);
      
      // Check pending rewards
      const expectedRewards = rewardRate * BigInt(15 * 24 * 60 * 60);
      expect(userInfo[1]).to.be.closeTo(expectedRewards, ethers.parseEther("0.01"));
      
      // Check time until unlock (should be around 15 days remaining)
      const expectedTimeRemaining = 15 * 24 * 60 * 60;
      expect(userInfo[2]).to.be.closeTo(BigInt(expectedTimeRemaining), BigInt(60)); // Allow 60 seconds variance
      
      // Check total rewards claimed
      expect(userInfo[3]).to.equal(0);
    });
  });
});
