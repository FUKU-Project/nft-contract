const hre = require("hardhat");
const fs = require("fs");

/**
 * Deploy script for FukunadNFT contract
 * Saves deployment info to deployment-info.json
 */
async function main() {
  console.log("🚀 Deploying Fukunad NFT Contract...\n");

  // Get deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("📝 Deploying with account:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", hre.ethers.formatEther(balance), "ETH\n");

  // Deploy contract
  console.log("⏳ Deploying contract...");
  const FukunadNFT = await hre.ethers.getContractFactory("FukunadNFT");

  const fukunadNFT = await FukunadNFT.deploy(
    "Fukunad NFT Collection", // Collection name
    "FUKU" // Symbol
  );

  await fukunadNFT.waitForDeployment();

  const address = await fukunadNFT.getAddress();
  const owner = await fukunadNFT.owner();

  console.log("✅ FukunadNFT deployed successfully!");
  console.log("📍 Contract address:", address);
  console.log("👑 Contract owner:", owner);

  // Save deployment information
  const deploymentInfo = {
    network: hre.network.name,
    contractAddress: address,
    contractName: "FukunadNFT",
    deployer: deployer.address,
    owner: owner,
    timestamp: new Date().toISOString(),
    blockNumber: await hre.ethers.provider.getBlockNumber(),
    collectionName: "Fukunad NFT Collection",
    symbol: "FUKU",
  };

  fs.writeFileSync(
    "deployment-info.json",
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log("\n📄 Deployment info saved to deployment-info.json");

  // Display next steps
  console.log("\n" + "═".repeat(60));
  console.log("📋 NEXT STEPS:");
  console.log("═".repeat(60));

  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("\n1️⃣  Verify contract on block explorer:");
    console.log(
      `   npx hardhat verify --network ${hre.network.name} ${address} "Fukunad NFT Collection" "FUKU"`
    );
  }

  console.log("\n2️⃣  Setup ranks and URIs:");
  console.log("   npm run setup");

  console.log("\n3️⃣  Assign ranks to users:");
  console.log("   npm run set-ranks");

  console.log("\n4️⃣  Enable minting:");
  console.log("   npm run enable-mint");

  console.log("\n" + "═".repeat(60) + "\n");
}

// Execute deployment
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Deployment failed:", error);
    process.exit(1);
  });
