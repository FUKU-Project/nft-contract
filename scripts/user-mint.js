const hre = require("hardhat");
const fs = require("fs");

// Script cho user mint NFT

async function main() {
  console.log("🎨 Fuku NFT - User Mint Script\n");

  // Đọc contract address
  if (!fs.existsSync("deployment-info.json")) {
    console.log("❌ deployment-info.json not found. Please deploy first.");
    return;
  }

  const deploymentInfo = JSON.parse(
    fs.readFileSync("deployment-info.json", "utf8")
  );
  const contractAddress = deploymentInfo.contractAddress;

  const [user] = await hre.ethers.getSigners();
  console.log("👤 User Address:", user.address);
  console.log("📝 Contract Address:", contractAddress);
  console.log("═".repeat(50));

  const FukuNFT = await hre.ethers.getContractFactory("FukuNFT");
  const contract = FukuNFT.attach(contractAddress);

  // Step 1: Check eligibility
  console.log("\n🔍 Checking eligibility...");

  const mintEnabled = await contract.mintEnabled();
  console.log("Mint enabled:", mintEnabled ? "✅ Yes" : "❌ No");

  if (!mintEnabled) {
    console.log(
      "❌ Minting is not enabled yet. Please wait for the owner to enable it."
    );
    return;
  }

  const hasMinted = await contract.hasUserMinted(user.address);
  console.log("Already minted:", hasMinted ? "❌ Yes" : "✅ No");

  if (hasMinted) {
    console.log("❌ You have already minted your NFT.");
    const balance = await contract.balanceOf(user.address);
    console.log(`You own ${balance} NFT(s).`);
    return;
  }

  const rank = await contract.getUserRank(user.address);
  const rankNames = [
    "NONE",
    "BRONZE",
    "SILVER",
    "GOLD",
    "PLATINUM",
    "DIAMOND",
  ];
  console.log("Your rank:", rankNames[rank]);

  if (rank === 0) {
    console.log("⚠️  No rank assigned. You will receive BRONZE NFT");
  } else {
    const rankURI = await contract.getRankURI(rank);
    console.log("NFT metadata:", rankURI);
  }

  console.log("\n✅ You are eligible to mint!");

  // Step 2: Mint
  console.log("\n🎨 Minting your NFT...");

  try {
    const tx = await contract.mint();
    console.log("Transaction hash:", tx.hash);
    console.log("⏳ Waiting for confirmation...");

    const receipt = await tx.wait();
    console.log("✅ Transaction confirmed!");

    // Parse event để lấy token ID
    for (const log of receipt.logs) {
      try {
        const parsed = contract.interface.parseLog(log);
        if (parsed.name === "NFTMinted") {
          console.log("\n🎉 NFT Minted Successfully!");
          console.log("═".repeat(50));
          console.log("Token ID:", parsed.args.tokenId.toString());
          console.log("Rank:", rankNames[parsed.args.rank]);
          console.log("Owner:", parsed.args.to);

          // Show token URI
          const tokenURI = await contract.tokenURI(parsed.args.tokenId);
          console.log("Metadata URI:", tokenURI);

          break;
        }
      } catch (e) {
        // Skip logs that aren't from this contract
      }
    }

    // Show updated balance
    const balance = await contract.balanceOf(user.address);
    console.log("\nYour total NFTs:", balance.toString());
  } catch (error) {
    console.log("\n❌ Mint failed!");

    if (error.message.includes("Already minted")) {
      console.log("You have already minted your NFT.");
    } else if (error.message.includes("not enabled")) {
      console.log("Minting is not enabled yet.");
    } else if (error.message.includes("URI not set")) {
      console.log("URI not set for your rank. Please contact the owner.");
    } else {
      console.log("Error:", error.message);
    }
  }
}

main().catch((error) => {
  console.error("❌ Error:", error);
  process.exitCode = 1;
});

