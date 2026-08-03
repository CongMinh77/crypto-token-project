const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("NCMVesting", function () {
  let NCMToken;
  let vndToken;
  let NCMVesting;
  let vndVesting;
  let owner;
  let beneficiary;
  let addr2;
  let addrs;

  const initialSupply = ethers.parseEther("100000000"); // 100 million
  const tokenCap = ethers.parseEther("1000000000"); // 1 billion
  const vestingAmount = ethers.parseEther("1000000"); // 1 million tokens for vesting

  // Vesting parameters
  const now = Math.floor(Date.now() / 1000);
  const start = now;
  const cliff = 6 * 30 * 24 * 60 * 60; // 6 months
  const duration = 2 * 365 * 24 * 60 * 60; // 2 years
  const slicePeriodSeconds = 30 * 24 * 60 * 60; // 30 days
  const revocable = true;

  beforeEach(async function () {
    // Get the ContractFactory and Signers
    NCMToken = await ethers.getContractFactory("NCMToken");
    NCMVesting = await ethers.getContractFactory("NCMVesting");
    [owner, beneficiary, addr2, ...addrs] = await ethers.getSigners();

    // Deploy the token
    vndToken = await NCMToken.deploy(owner.address, initialSupply, tokenCap);

    // Deploy the vesting contract
    vndVesting = await NCMVesting.deploy(
      await vndToken.getAddress(),
      owner.address
    );

    // Transfer tokens to vesting contract
    await vndToken.transfer(await vndVesting.getAddress(), vestingAmount);
  });

  describe("Deployment", function () {
    it("Should set the right token address", async function () {
      expect(await vndVesting.token()).to.equal(await vndToken.getAddress());
    });

    it("Should set the right owner", async function () {
      expect(await vndVesting.owner()).to.equal(owner.address);
    });
  });

  describe("Creating Vesting Schedules", function () {
    it("Should create a vesting schedule correctly", async function () {
      // Create vesting schedule
      await vndVesting.createVestingSchedule(
        beneficiary.address,
        start,
        cliff,
        duration,
        slicePeriodSeconds,
        vestingAmount,
        revocable
      );

      // Get vesting schedule ID
      const scheduleId = await vndVesting.computeVestingScheduleId(beneficiary.address, 0);
      
      // Get vesting schedule
      const schedule = await vndVesting.getVestingSchedule(scheduleId);
      
      // Check schedule details
      expect(schedule.initialized).to.be.true;
      expect(schedule.beneficiary).to.equal(beneficiary.address);
      expect(schedule.cliff).to.equal(cliff);
      expect(schedule.start).to.equal(start);
      expect(schedule.duration).to.equal(duration);
      expect(schedule.slicePeriodSeconds).to.equal(slicePeriodSeconds);
      expect(schedule.amountTotal).to.equal(vestingAmount);
      expect(schedule.released).to.equal(0);
      expect(schedule.revocable).to.equal(revocable);
      expect(schedule.revoked).to.be.false;
    });

    it("Should track vesting schedules for beneficiary", async function () {
      // Create vesting schedule
      await vndVesting.createVestingSchedule(
        beneficiary.address,
        start,
        cliff,
        duration,
        slicePeriodSeconds,
        vestingAmount,
        revocable
      );

      // Check beneficiary's vesting schedules
      const scheduleIds = await vndVesting.getVestingSchedulesForBeneficiary(beneficiary.address);
      expect(scheduleIds.length).to.equal(1);
      
      const scheduleCount = await vndVesting.getVestingSchedulesCountForBeneficiary(beneficiary.address);
      expect(scheduleCount).to.equal(1);
    });

    it("Should not allow creating schedule with invalid parameters", async function () {
      // Duration must be > 0
      await expect(
        vndVesting.createVestingSchedule(
          beneficiary.address,
          start,
          cliff,
          0, // Invalid duration
          slicePeriodSeconds,
          vestingAmount,
          revocable
        )
      ).to.be.revertedWith("NCMVesting: duration must be > 0");

      // Amount must be > 0
      await expect(
        vndVesting.createVestingSchedule(
          beneficiary.address,
          start,
          cliff,
          duration,
          slicePeriodSeconds,
          0, // Invalid amount
          revocable
        )
      ).to.be.revertedWith("NCMVesting: amount must be > 0");

      // SlicePeriodSeconds must be > 0
      await expect(
        vndVesting.createVestingSchedule(
          beneficiary.address,
          start,
          cliff,
          duration,
          0, // Invalid slicePeriodSeconds
          vestingAmount,
          revocable
        )
      ).to.be.revertedWith("NCMVesting: slicePeriodSeconds must be > 0");

      // Duration must be >= cliff
      await expect(
        vndVesting.createVestingSchedule(
          beneficiary.address,
          start,
          duration + 1, // Cliff > duration
          duration,
          slicePeriodSeconds,
          vestingAmount,
          revocable
        )
      ).to.be.revertedWith("NCMVesting: duration must be >= cliff");
    });

    it("Should not allow non-owner to create vesting schedule", async function () {
      await expect(
        vndVesting.connect(beneficiary).createVestingSchedule(
          beneficiary.address,
          start,
          cliff,
          duration,
          slicePeriodSeconds,
          vestingAmount,
          revocable
        )
      ).to.be.revertedWithCustomError(vndVesting, "OwnableUnauthorizedAccount");
    });
  });

  describe("Computing Releasable Amount", function () {
    beforeEach(async function () {
      // Create vesting schedule
      await vndVesting.createVestingSchedule(
        beneficiary.address,
        start,
        cliff,
        duration,
        slicePeriodSeconds,
        vestingAmount,
        revocable
      );
    });

    it("Should return 0 before cliff", async function () {
      // Get vesting schedule ID
      const scheduleId = await vndVesting.computeVestingScheduleId(beneficiary.address, 0);
      
      // Check releasable amount (should be 0 before cliff)
      const releasable = await vndVesting.computeReleasableAmount(scheduleId);
      expect(releasable).to.equal(0);
    });

    it("Should calculate correct amount after cliff but before end", async function () {
      // Get vesting schedule ID
      const scheduleId = await vndVesting.computeVestingScheduleId(beneficiary.address, 0);
      
      // Fast forward time to after cliff but before end
      await time.increase(cliff + slicePeriodSeconds); // Cliff + 1 slice period
      
      // Check releasable amount
      const releasable = await vndVesting.computeReleasableAmount(scheduleId);
      
      // Expected: vestingAmount * (cliff + slicePeriodSeconds) / duration
      const expectedReleasable = (vestingAmount * BigInt(cliff + slicePeriodSeconds)) / BigInt(duration);
      
      // Allow for small rounding differences
      expect(releasable).to.be.closeTo(expectedReleasable, ethers.parseEther("0.1"));
    });

    it("Should return full amount after duration", async function () {
      // Get vesting schedule ID
      const scheduleId = await vndVesting.computeVestingScheduleId(beneficiary.address, 0);
      
      // Fast forward time to after duration
      await time.increase(duration + 1);
      
      // Check releasable amount
      const releasable = await vndVesting.computeReleasableAmount(scheduleId);
      expect(releasable).to.equal(vestingAmount);
    });
  });

  describe("Releasing Tokens", function () {
    beforeEach(async function () {
      // Create vesting schedule
      await vndVesting.createVestingSchedule(
        beneficiary.address,
        start,
        cliff,
        duration,
        slicePeriodSeconds,
        vestingAmount,
        revocable
      );
    });

    it("Should not release tokens before cliff", async function () {
      // Get vesting schedule ID
      const scheduleId = await vndVesting.computeVestingScheduleId(beneficiary.address, 0);
      
      // Try to release tokens
      await expect(
        vndVesting.connect(beneficiary).release(scheduleId)
      ).to.be.revertedWith("NCMVesting: no tokens are due");
    });

    it("Should release tokens after cliff", async function () {
      // Get vesting schedule ID
      const scheduleId = await vndVesting.computeVestingScheduleId(beneficiary.address, 0);
      
      // Fast forward time to after cliff
      await time.increase(cliff + slicePeriodSeconds);
      
      // Get releasable amount
      const releasable = await vndVesting.computeReleasableAmount(scheduleId);
      
      // Get balance before release
      const balanceBefore = await vndToken.balanceOf(beneficiary.address);
      
      // Release tokens
      await vndVesting.connect(beneficiary).release(scheduleId);
      
      // Get balance after release
      const balanceAfter = await vndToken.balanceOf(beneficiary.address);
      
      // Check balance increased by releasable amount
      expect(balanceAfter - balanceBefore).to.equal(releasable);
      
      // Check schedule was updated
      const schedule = await vndVesting.getVestingSchedule(scheduleId);
      expect(schedule.released).to.equal(releasable);
    });

    it("Should not allow non-beneficiary to release tokens", async function () {
      // Get vesting schedule ID
      const scheduleId = await vndVesting.computeVestingScheduleId(beneficiary.address, 0);
      
      // Fast forward time to after cliff
      await time.increase(cliff + slicePeriodSeconds);
      
      // Try to release tokens as non-beneficiary
      await expect(
        vndVesting.connect(addr2).release(scheduleId)
      ).to.be.revertedWith("NCMVesting: only beneficiary can release");
    });
  });

  describe("Revoking Vesting Schedules", function () {
    beforeEach(async function () {
      // Create revocable vesting schedule
      await vndVesting.createVestingSchedule(
        beneficiary.address,
        start,
        cliff,
        duration,
        slicePeriodSeconds,
        vestingAmount,
        true // revocable
      );
      
      // Create non-revocable vesting schedule
      await vndVesting.createVestingSchedule(
        addr2.address,
        start,
        cliff,
        duration,
        slicePeriodSeconds,
        vestingAmount / BigInt(2),
        false // non-revocable
      );
    });

    it("Should revoke a revocable vesting schedule", async function () {
      // Get vesting schedule ID
      const scheduleId = await vndVesting.computeVestingScheduleId(beneficiary.address, 0);
      
      // Fast forward time to after cliff
      await time.increase(cliff + slicePeriodSeconds);
      
      // Get releasable amount
      const releasable = await vndVesting.computeReleasableAmount(scheduleId);
      
      // Get balance before revoke
      const balanceBefore = await vndToken.balanceOf(beneficiary.address);
      
      // Revoke vesting schedule
      await vndVesting.revoke(scheduleId);
      
      // Get balance after revoke
      const balanceAfter = await vndToken.balanceOf(beneficiary.address);
      
      // Check balance increased by releasable amount
      expect(balanceAfter - balanceBefore).to.equal(releasable);
      
      // Check schedule was revoked
      const schedule = await vndVesting.getVestingSchedule(scheduleId);
      expect(schedule.revoked).to.be.true;
      
      // Check no more tokens can be released
      expect(await vndVesting.computeReleasableAmount(scheduleId)).to.equal(0);
    });

    it("Should not revoke a non-revocable vesting schedule", async function () {
      // Get vesting schedule ID
      const scheduleId = await vndVesting.computeVestingScheduleId(addr2.address, 1);
      
      // Try to revoke non-revocable schedule
      await expect(
        vndVesting.revoke(scheduleId)
      ).to.be.revertedWith("NCMVesting: vesting schedule is not revocable");
    });

    it("Should not allow non-owner to revoke vesting schedule", async function () {
      // Get vesting schedule ID
      const scheduleId = await vndVesting.computeVestingScheduleId(beneficiary.address, 0);
      
      // Try to revoke as non-owner
      await expect(
        vndVesting.connect(beneficiary).revoke(scheduleId)
      ).to.be.revertedWithCustomError(vndVesting, "OwnableUnauthorizedAccount");
    });
  });

  describe("Withdrawing Tokens", function () {
    beforeEach(async function () {
      // Create vesting schedule with half the tokens
      await vndVesting.createVestingSchedule(
        beneficiary.address,
        start,
        cliff,
        duration,
        slicePeriodSeconds,
        vestingAmount / BigInt(2),
        revocable
      );
    });

    it("Should allow owner to withdraw excess tokens", async function () {
      // Get withdrawable amount
      const withdrawable = await vndVesting.getWithdrawableAmount();
      expect(withdrawable).to.equal(vestingAmount / BigInt(2));
      
      // Get balance before withdraw
      const balanceBefore = await vndToken.balanceOf(owner.address);
      
      // Withdraw tokens
      await vndVesting.withdraw(withdrawable);
      
      // Get balance after withdraw
      const balanceAfter = await vndToken.balanceOf(owner.address);
      
      // Check balance increased by withdrawable amount
      expect(balanceAfter - balanceBefore).to.equal(withdrawable);
      
      // Check withdrawable amount is now 0
      expect(await vndVesting.getWithdrawableAmount()).to.equal(0);
    });

    it("Should not allow withdrawing more than available", async function () {
      // Get withdrawable amount
      const withdrawable = await vndVesting.getWithdrawableAmount();
      
      // Try to withdraw more than available
      await expect(
        vndVesting.withdraw(withdrawable + BigInt(1))
      ).to.be.revertedWith("NCMVesting: not enough withdrawable funds");
    });

    it("Should not allow non-owner to withdraw", async function () {
      // Get withdrawable amount
      const withdrawable = await vndVesting.getWithdrawableAmount();
      
      // Try to withdraw as non-owner
      await expect(
        vndVesting.connect(beneficiary).withdraw(withdrawable)
      ).to.be.revertedWithCustomError(vndVesting, "OwnableUnauthorizedAccount");
    });
  });
});
