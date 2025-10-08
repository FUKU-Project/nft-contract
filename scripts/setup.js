const hre = require("hardhat");
const fs = require("fs");

/**
 * Setup script for FukunadNFT contract
 * Sets rank URIs for all tiers
 */
async function main() {
  console.log("⚙️  Setting up Fukunad NFT Contract...\n");

  // Load deployment info
  if (!fs.existsSync("deployment-info.json")) {
    console.log("❌ deployment-info.json not found.");
    console.log("   Please deploy the contract first: npm run deploy");
    process.exit(1);
  }

  const deploymentInfo = JSON.parse(
    fs.readFileSync("deployment-info.json", "utf8")
  );
  const contractAddress = deploymentInfo.contractAddress;

  console.log("📝 Contract Address:", contractAddress);
  console.log("🌐 Network:", hre.network.name);
  console.log("═".repeat(60) + "\n");

  // Get contract instance
  const FukunadNFT = await hre.ethers.getContractFactory("FukunadNFT");
  const contract = FukunadNFT.attach(contractAddress);

  // Check if caller is owner
  const [signer] = await hre.ethers.getSigners();
  const owner = await contract.owner();

  if (signer.address.toLowerCase() !== owner.toLowerCase()) {
    console.log("❌ Error: You are not the contract owner");
    console.log("   Your address:", signer.address);
    console.log("   Owner address:", owner);
    process.exit(1);
  }

  // Step 1: Set Rank URIs
  console.log("📦 Step 1: Setting Rank URIs...\n");

  // IMPORTANT: Replace these with your actual IPFS/metadata URIs
  const rankURIs = [
    "ipfs://QmBronzeHash/metadata.json", // BRONZE
    "ipfs://QmSilverHash/metadata.json", // SILVER
    "ipfs://QmGoldHash/metadata.json", // GOLD
    "ipfs://QmPlatinumHash/metadata.json", // PLATINUM
    "ipfs://QmDiamondHash/metadata.json", // DIAMOND
  ];

  console.log("⚠️  Using placeholder URIs. Please update in scripts/setup.js:");
  rankURIs.forEach((uri, index) => {
    const rankNames = ["BRONZE", "SILVER", "GOLD", "PLATINUM", "DIAMOND"];
    console.log(`   ${rankNames[index]}: ${uri}`);
  });
  console.log();

  // Set all rank URIs in one transaction
  console.log("⏳ Setting rank URIs...");
  const tx = await contract.setAllRankURIs(rankURIs);
  await tx.wait();
  console.log("✅ Rank URIs set successfully");
  console.log("   Transaction hash:", tx.hash);

  // Verify URIs were set
  console.log("\n🔍 Verifying URIs...");
  const rankNames = ["NONE", "BRONZE", "SILVER", "GOLD", "PLATINUM", "DIAMOND"];
  for (let i = 1; i <= 5; i++) {
    const uri = await contract.getRankURI(i);
    console.log(`   ${rankNames[i]}: ${uri ? "✓" : "✗"}`);
  }

  // Check mint status
  console.log("\n📊 Current Contract Status:");
  const mintEnabled = await contract.mintEnabled();
  const totalSupply = await contract.totalSupply();
  console.log("   Mint Enabled:", mintEnabled ? "Yes ✓" : "No ✗");
  console.log("   Total Supply:", totalSupply.toString());

  // Update deployment info
  deploymentInfo.setupCompleted = true;
  deploymentInfo.setupTimestamp = new Date().toISOString();
  deploymentInfo.rankURIs = {
    BRONZE: rankURIs[0],
    SILVER: rankURIs[1],
    GOLD: rankURIs[2],
    PLATINUM: rankURIs[3],
    DIAMOND: rankURIs[4],
  };

  fs.writeFileSync(
    "deployment-info.json",
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("\n" + "═".repeat(60));
  console.log("✨ Setup Complete!");
  console.log("═".repeat(60));
  console.log("\n📋 Next Steps:");
  console.log(
    "   1. Update rank URIs with real IPFS hashes in scripts/setup.js"
  );
  console.log("   2. Run setup again: npm run setup");
  console.log("   3. Assign ranks to users: npm run set-ranks");
  console.log("   4. Enable minting: npm run enable-mint\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Setup failed:", error);
    process.exit(1);
  });
