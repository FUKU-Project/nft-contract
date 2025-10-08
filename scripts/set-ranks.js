const hre = require("hardhat");
const fs = require("fs");

/**
 * Script to assign ranks to users
 * Edit the USERS_AND_RANKS array below with your data
 */

// CONFIGURATION: Edit this array with your users and their ranks
const USERS_AND_RANKS = [
  // Example entries - replace with actual addresses
  // { address: "0x1111111111111111111111111111111111111111", rank: 1 }, // BRONZE
  // { address: "0x2222222222222222222222222222222222222222", rank: 2 }, // SILVER
  // { address: "0x3333333333333333333333333333333333333333", rank: 3 }, // GOLD
  // { address: "0x4444444444444444444444444444444444444444", rank: 4 }, // PLATINUM
  // { address: "0x5555555555555555555555555555555555555555", rank: 5 }, // DIAMOND
];

const RANK_NAMES = {
  0: "NONE",
  1: "BRONZE",
  2: "SILVER",
  3: "GOLD",
  4: "PLATINUM",
  5: "DIAMOND",
};

async function main() {
  console.log("👥 Setting User Ranks for Fukunad NFT...\n");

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

  // Check if users are configured
  if (USERS_AND_RANKS.length === 0) {
    console.log("⚠️  No users configured!");
    console.log("\n📝 To assign ranks:");
    console.log("   1. Edit scripts/set-ranks.js");
    console.log("   2. Add users to USERS_AND_RANKS array");
    console.log("   3. Run: npm run set-ranks\n");
    console.log("Example:");
    console.log('   { address: "0x123...", rank: 3 }, // GOLD');
    process.exit(0);
  }

  // Validate and prepare data
  const addresses = [];
  const ranks = [];

  console.log("🔍 Validating user data...\n");

  for (const entry of USERS_AND_RANKS) {
    // Validate address
    if (!hre.ethers.isAddress(entry.address)) {
      console.log(`❌ Invalid address: ${entry.address}`);
      process.exit(1);
    }

    // Validate rank
    if (entry.rank < 1 || entry.rank > 5) {
      console.log(`❌ Invalid rank ${entry.rank} for ${entry.address}`);
      console.log("   Rank must be between 1 (BRONZE) and 5 (DIAMOND)");
      process.exit(1);
    }

    addresses.push(entry.address);
    ranks.push(entry.rank);

    console.log(
      `✓ ${entry.address.slice(0, 6)}...${entry.address.slice(-4)} → ${
        RANK_NAMES[entry.rank]
      }`
    );
  }

  console.log(`\n📊 Total users to assign: ${addresses.length}`);

  // Confirm before proceeding (in production, you might want to add a prompt)
  console.log("\n⏳ Assigning ranks...");

  try {
    const tx = await contract.setBatchUserRanks(addresses, ranks);
    console.log("   Transaction hash:", tx.hash);
    console.log("   Waiting for confirmation...");

    await tx.wait();

    console.log("✅ Ranks assigned successfully!\n");

    // Verify assignments
    console.log("🔍 Verifying assignments...");
    for (let i = 0; i < addresses.length; i++) {
      const assignedRank = await contract.getUserRank(addresses[i]);
      const expectedRank = ranks[i];

      if (Number(assignedRank) === expectedRank) {
        console.log(
          `   ✓ ${addresses[i].slice(0, 6)}...${addresses[i].slice(-4)}: ${
            RANK_NAMES[expectedRank]
          }`
        );
      } else {
        console.log(
          `   ✗ ${addresses[i].slice(0, 6)}...${addresses[i].slice(
            -4
          )}: Expected ${RANK_NAMES[expectedRank]}, got ${
            RANK_NAMES[Number(assignedRank)]
          }`
        );
      }
    }

    console.log("\n" + "═".repeat(60));
    console.log("✨ Rank Assignment Complete!");
    console.log("═".repeat(60));
    console.log("\n📋 Next Step:");
    console.log("   Enable minting: npm run enable-mint\n");
  } catch (error) {
    console.error("\n❌ Failed to assign ranks:", error.message);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Error:", error);
    process.exit(1);
  });
