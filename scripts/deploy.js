// Script to deploy the NCM Token and related contracts

const hre = require("hardhat");

async function main() {
  console.log("Deploying NCM Token ecosystem...");

  // Get the contract factories
  const NCMToken = await hre.ethers.getContractFactory("NCMToken");
  const NCMStaking = await hre.ethers.getContractFactory("NCMStaking");
  const NCMVesting = await hre.ethers.getContractFactory("NCMVesting");
  const NCMTimelock = await hre.ethers.getContractFactory("NCMTimelock");
  const NCMGovernance = await hre.ethers.getContractFactory("NCMGovernance");

  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  // Deploy NCM Token
  // Initial supply: 100 million tokens (100,000,000 * 10^18)
  // Cap: 1 billion tokens (1,000,000,000 * 10^18)
  const initialSupply = hre.ethers.parseEther("100000000");
  const tokenCap = hre.ethers.parseEther("1000000000");
  
  console.log("Deploying NCM Token...");
  const ncmToken = await NCMToken.deploy(deployer.address, initialSupply, tokenCap);
  await ncmToken.waitForDeployment();
  console.log("NCM Token deployed to:", await ncmToken.getAddress());

  // Deploy NCM Staking
  // Reward rate: 0.0001 tokens per second (about 8.64 tokens per day)
  const rewardRate = hre.ethers.parseEther("0.0001");
  
  console.log("Deploying NCM Staking...");
  const ncmStaking = await NCMStaking.deploy(
    await ncmToken.getAddress(),
    rewardRate,
    deployer.address
  );
  await ncmStaking.waitForDeployment();
  console.log("NCM Staking deployed to:", await ncmStaking.getAddress());

  // Deploy NCM Vesting
  console.log("Deploying NCM Vesting...");
  const ncmVesting = await NCMVesting.deploy(
    await ncmToken.getAddress(),
    deployer.address
  );
  await ncmVesting.waitForDeployment();
  console.log("NCM Vesting deployed to:", await ncmVesting.getAddress());

  // Deploy NCM Timelock
  // Minimum delay: 2 days (172800 seconds)
  const minDelay = 172800;
  
  console.log("Deploying NCM Timelock...");
  const ncmTimelock = await NCMTimelock.deploy(
    minDelay,
    [], // No proposers initially
    [], // No executors initially
    deployer.address
  );
  await ncmTimelock.waitForDeployment();
  console.log("NCM Timelock deployed to:", await ncmTimelock.getAddress());

  // Deploy NCM Governance
  console.log("Deploying NCM Governance...");
  const ncmGovernance = await NCMGovernance.deploy(
    await ncmToken.getAddress(),
    await ncmTimelock.getAddress()
  );
  await ncmGovernance.waitForDeployment();
  console.log("NCM Governance deployed to:", await ncmGovernance.getAddress());

  // Setup roles for Timelock
  console.log("Setting up roles for Timelock...");
  
  // Get role identifiers
  const proposerRole = await ncmTimelock.PROPOSER_ROLE();
  const executorRole = await ncmTimelock.EXECUTOR_ROLE();
  const adminRole = await ncmTimelock.TIMELOCK_ADMIN_ROLE();

  // Grant proposer role to governance contract
  await ncmTimelock.grantRole(proposerRole, await ncmGovernance.getAddress());
  
  // Grant executor role to governance contract (optional)
  await ncmTimelock.grantRole(executorRole, await ncmGovernance.getAddress());
  
  // Revoke admin role from deployer (optional - for decentralization)
  // await ncmTimelock.revokeRole(adminRole, deployer.address);

  console.log("Deployment complete!");
  console.log("NCM Token:", await ncmToken.getAddress());
  console.log("NCM Staking:", await ncmStaking.getAddress());
  console.log("NCM Vesting:", await ncmVesting.getAddress());
  console.log("NCM Timelock:", await ncmTimelock.getAddress());
  console.log("NCM Governance:", await ncmGovernance.getAddress());

  // Fund the staking contract with some tokens for rewards
  const stakingFunds = hre.ethers.parseEther("1000000"); // 1 million tokens
  console.log(`Funding staking contract with ${hre.ethers.formatEther(stakingFunds)} tokens...`);
  await ncmToken.transfer(await ncmStaking.getAddress(), stakingFunds);
  console.log("Staking contract funded!");
}

// Execute the deployment
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
