const hre = require("hardhat");
const fs = require("fs");

/**
 * Script to enable/disable minting
 */
async function main() {
  const enable = process.env.ENABLE !== "false"; // Default to enable

  console.log(
    `🔓 ${enable ? "Enabling" : "Disabling"} Minting for Fukunad NFT...\n`
  );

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

  // Check current status
  const currentStatus = await contract.mintEnabled();
  console.log("📊 Current Status:");
  console.log("   Mint Enabled:", currentStatus ? "Yes ✓" : "No ✗");

  if (currentStatus === enable) {
    console.log(`\n⚠️  Minting is already ${enable ? "enabled" : "disabled"}`);
    process.exit(0);
  }

  // Pre-flight checks if enabling
  if (enable) {
    console.log("\n🔍 Pre-flight checks...");

    // Check if URIs are set
    const rankNames = ["BRONZE", "SILVER", "GOLD", "PLATINUM", "DIAMOND"];
    let allURIsSet = true;

    for (let i = 1; i <= 5; i++) {
      const uri = await contract.getRankURI(i);
      if (!uri || uri.length === 0) {
        console.log(`   ✗ ${rankNames[i - 1]} URI not set`);
        allURIsSet = false;
      } else {
        console.log(`   ✓ ${rankNames[i - 1]} URI set`);
      }
    }

    if (!allURIsSet) {
      console.log(
        "\n❌ Error: Not all rank URIs are set. Run setup first: npm run setup"
      );
      process.exit(1);
    }

    console.log("   ✅ All URIs configured");
  }

  // Enable/disable minting
  console.log(`\n⏳ ${enable ? "Enabling" : "Disabling"} minting...`);

  try {
    const tx = await contract.setMintEnabled(enable);
    console.log("   Transaction hash:", tx.hash);
    console.log("   Waiting for confirmation...");

    await tx.wait();

    // Verify status changed
    const newStatus = await contract.mintEnabled();

    if (newStatus === enable) {
      console.log(
        `✅ Minting ${enable ? "enabled" : "disabled"} successfully!`
      );

      if (enable) {
        console.log("\n" + "═".repeat(60));
        console.log("🎉 CONTRACT IS READY FOR MINTING!");
        console.log("═".repeat(60));
        console.log("\n📋 Users can now mint their NFTs:");
        console.log(
          "   - Users with assigned ranks will receive their tier NFT"
        );
        console.log("   - Users without ranks will receive BRONZE NFT");
        console.log("   - Each address can mint only once\n");
      }
    } else {
      console.log("⚠️  Status did not change as expected");
    }
  } catch (error) {
    console.error(
      `\n❌ Failed to ${enable ? "enable" : "disable"} minting:`,
      error.message
    );
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Error:", error);
    process.exit(1);
  });
