const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("NCMToken", function () {
  let NCMToken;
  let vndToken;
  let owner;
  let addr1;
  let addr2;
  let addrs;

  const initialSupply = ethers.parseEther("100000000"); // 100 million
  const tokenCap = ethers.parseEther("1000000000"); // 1 billion

  beforeEach(async function () {
    // Get the ContractFactory and Signers
    NCMToken = await ethers.getContractFactory("NCMToken");
    [owner, addr1, addr2, ...addrs] = await ethers.getSigners();

    // Deploy the token
    vndToken = await NCMToken.deploy(owner.address, initialSupply, tokenCap);
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await vndToken.owner()).to.equal(owner.address);
    });

    it("Should assign the total supply of tokens to the owner", async function () {
      const ownerBalance = await vndToken.balanceOf(owner.address);
      expect(await vndToken.totalSupply()).to.equal(ownerBalance);
    });

    it("Should set the correct initial supply", async function () {
      expect(await vndToken.totalSupply()).to.equal(initialSupply);
    });

    it("Should set the correct cap", async function () {
      expect(await vndToken.cap()).to.equal(tokenCap);
    });

    it("Should set the correct name and symbol", async function () {
      expect(await vndToken.name()).to.equal("NCM Digital Token");
      expect(await vndToken.symbol()).to.equal("NCM");
    });
  });

  describe("Transactions", function () {
    it("Should transfer tokens between accounts", async function () {
      // Transfer 50 tokens from owner to addr1
      await vndToken.transfer(addr1.address, 50);
      const addr1Balance = await vndToken.balanceOf(addr1.address);
      expect(addr1Balance).to.equal(50);

      // Transfer 50 tokens from addr1 to addr2
      await vndToken.connect(addr1).transfer(addr2.address, 50);
      const addr2Balance = await vndToken.balanceOf(addr2.address);
      expect(addr2Balance).to.equal(50);
    });

    it("Should fail if sender doesn't have enough tokens", async function () {
      const initialOwnerBalance = await vndToken.balanceOf(owner.address);

      // Try to send 1 token from addr1 (0 tokens) to owner
      await expect(
        vndToken.connect(addr1).transfer(owner.address, 1)
      ).to.be.revertedWithCustomError(vndToken, "ERC20InsufficientBalance");

      // Owner balance shouldn't have changed
      expect(await vndToken.balanceOf(owner.address)).to.equal(initialOwnerBalance);
    });

    it("Should update balances after transfers", async function () {
      const initialOwnerBalance = await vndToken.balanceOf(owner.address);

      // Transfer 100 tokens from owner to addr1
      await vndToken.transfer(addr1.address, 100);

      // Transfer another 50 tokens from owner to addr2
      await vndToken.transfer(addr2.address, 50);

      // Check balances
      const finalOwnerBalance = await vndToken.balanceOf(owner.address);
      expect(finalOwnerBalance).to.equal(initialOwnerBalance - BigInt(150));

      const addr1Balance = await vndToken.balanceOf(addr1.address);
      expect(addr1Balance).to.equal(100);

      const addr2Balance = await vndToken.balanceOf(addr2.address);
      expect(addr2Balance).to.equal(50);
    });
  });

  describe("Minting", function () {
    it("Should allow owner to mint tokens", async function () {
      const initialSupply = await vndToken.totalSupply();
      const mintAmount = ethers.parseEther("1000");
      
      await vndToken.mint(addr1.address, mintAmount);
      
      expect(await vndToken.totalSupply()).to.equal(initialSupply + mintAmount);
      expect(await vndToken.balanceOf(addr1.address)).to.equal(mintAmount);
    });

    it("Should not allow non-owner to mint tokens", async function () {
      await expect(
        vndToken.connect(addr1).mint(addr1.address, 1000)
      ).to.be.revertedWithCustomError(vndToken, "OwnableUnauthorizedAccount");
    });

    it("Should not allow minting beyond cap", async function () {
      const currentSupply = await vndToken.totalSupply();
      const exceedAmount = tokenCap - currentSupply + BigInt(1);
      
      await expect(
        vndToken.mint(addr1.address, exceedAmount)
      ).to.be.revertedWith("NCMToken: cap exceeded");
    });
  });

  describe("Burning", function () {
    it("Should allow users to burn their tokens", async function () {
      const initialSupply = await vndToken.totalSupply();
      const burnAmount = ethers.parseEther("1000");
      
      // First transfer some tokens to addr1
      await vndToken.transfer(addr1.address, burnAmount);
      
      // Now burn them
      await vndToken.connect(addr1).burn(burnAmount);
      
      expect(await vndToken.totalSupply()).to.equal(initialSupply - burnAmount);
      expect(await vndToken.balanceOf(addr1.address)).to.equal(0);
    });
  });

  describe("Pausing", function () {
    it("Should allow owner to pause and unpause transfers", async function () {
      // Pause the token
      await vndToken.pause();
      expect(await vndToken.paused()).to.equal(true);
      
      // Try to transfer while paused
      await expect(
        vndToken.transfer(addr1.address, 100)
      ).to.be.revertedWithCustomError(vndToken, "EnforcedPause");
      
      // Unpause the token
      await vndToken.unpause();
      expect(await vndToken.paused()).to.equal(false);
      
      // Transfer should work now
      await vndToken.transfer(addr1.address, 100);
      expect(await vndToken.balanceOf(addr1.address)).to.equal(100);
    });

    it("Should not allow non-owner to pause", async function () {
      await expect(
        vndToken.connect(addr1).pause()
      ).to.be.revertedWithCustomError(vndToken, "OwnableUnauthorizedAccount");
    });
  });
});
