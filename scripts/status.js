const hre = require("hardhat");
const fs = require("fs");

/**
 * Script to check contract status
 */
async function main() {
  console.log("📊 Fukunad NFT Contract Status\n");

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

  console.log("📝 Contract Information:");
  console.log("═".repeat(60));
  console.log("   Address:", contractAddress);
  console.log("   Network:", hre.network.name);
  console.log(
    "   Deployed:",
    new Date(deploymentInfo.timestamp).toLocaleString()
  );
  console.log();

  // Get contract instance
  const FukunadNFT = await hre.ethers.getContractFactory("FukunadNFT");
  const contract = FukunadNFT.attach(contractAddress);

  // Get contract state
  const owner = await contract.owner();
  const mintEnabled = await contract.mintEnabled();
  const totalSupply = await contract.totalSupply();

  console.log("👑 Ownership:");
  console.log("═".repeat(60));
  console.log("   Owner:", owner);
  console.log();

  console.log("⚙️  Configuration:");
  console.log("═".repeat(60));
  console.log("   Mint Enabled:", mintEnabled ? "Yes ✅" : "No ❌");
  console.log("   Total Supply:", totalSupply.toString(), "NFTs");
  console.log();

  // Check rank URIs
  console.log("📦 Rank URIs:");
  console.log("═".repeat(60));
  const rankNames = ["BRONZE", "SILVER", "GOLD", "PLATINUM", "DIAMOND"];

  for (let i = 1; i <= 5; i++) {
    const uri = await contract.getRankURI(i);
    const status = uri && uri.length > 0 ? "✅" : "❌";
    console.log(`   ${rankNames[i - 1]}:`, status);
    if (uri && uri.length > 0) {
      console.log(`      ${uri}`);
    }
  }
  console.log();

  // Summary and next steps
  console.log("📋 Status Summary:");
  console.log("═".repeat(60));

  const allURIsSet = await Promise.all(
    [1, 2, 3, 4, 5].map(async (i) => {
      const uri = await contract.getRankURI(i);
      return uri && uri.length > 0;
    })
  ).then((results) => results.every((r) => r));

  if (!allURIsSet) {
    console.log("   ⚠️  URIs not configured - Run: npm run setup");
  } else if (!mintEnabled) {
    console.log("   ⚠️  Minting disabled - Run: npm run enable-mint");
  } else {
    console.log("   ✅ Contract is ready for minting!");
  }
  console.log();

  // Check caller's status if connected
  try {
    const [signer] = await hre.ethers.getSigners();
    const userRank = await contract.getUserRank(signer.address);
    const hasMinted = await contract.hasUserMinted(signer.address);
    const balance = await contract.balanceOf(signer.address);

    console.log("👤 Your Status:");
    console.log("═".repeat(60));
    console.log("   Address:", signer.address);
    console.log(
      "   Rank:",
      rankNames[Number(userRank) - 1] || "NONE (will get BRONZE)"
    );
    console.log("   Has Minted:", hasMinted ? "Yes" : "No");
    console.log("   NFT Balance:", balance.toString());
    console.log();
  } catch (error) {
    // Silent fail if can't get signer info
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Error:", error);
    process.exit(1);
  });
