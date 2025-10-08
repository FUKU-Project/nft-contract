# Fukunad NFT - Deployment Guide

## 📋 Table of Contents

1. [Quick Start](#quick-start)
2. [Available Scripts](#available-scripts)
3. [Step-by-Step Deployment](#step-by-step-deployment)
4. [Configuration](#configuration)
5. [Network Setup](#network-setup)
6. [Verification](#verification)

---

## 🚀 Quick Start

### Complete Deployment Flow

```bash
# 1. Compile contracts
npm run compile

# 2. Deploy contract (defaults to hardhat network)
npm run deploy

# 3. Setup rank URIs
npm run setup

# 4. Assign ranks to users
npm run set-ranks

# 5. Enable minting
npm run enable-mint

# 6. Check status
npm run status
```

---

## 📜 Available Scripts

### Compilation & Testing

```bash
npm run compile       # Compile contracts
npm run test          # Run tests
npm run clean         # Clean artifacts
npm run coverage      # Generate coverage report
```

### Deployment

```bash
npm run deploy                 # Deploy to Monad Testnet (default)
npm run deploy:localhost       # Deploy to local Hardhat node
npm run deploy:testnet         # Deploy to Monad Testnet
npm run deploy:mainnet         # Deploy to Monad Mainnet
```

### Setup

```bash
npm run setup                  # Setup rank URIs on Monad Testnet (default)
npm run setup:localhost        # Setup on localhost
npm run setup:testnet          # Setup on Monad Testnet
npm run setup:mainnet          # Setup on Monad Mainnet
```

### Rank Management

```bash
npm run set-ranks              # Assign ranks on Monad Testnet (default)
npm run set-ranks:localhost    # Assign on localhost
npm run set-ranks:testnet      # Assign on Monad Testnet
npm run set-ranks:mainnet      # Assign on Monad Mainnet
```

### Mint Control

```bash
npm run enable-mint            # Enable minting on Monad Testnet (default)
npm run enable-mint:localhost  # Enable on localhost
npm run enable-mint:testnet    # Enable on Monad Testnet
npm run enable-mint:mainnet    # Enable on Monad Mainnet

npm run disable-mint           # Disable minting on Monad Testnet (default)
npm run disable-mint:localhost # Disable on localhost
npm run disable-mint:testnet   # Disable on Monad Testnet
npm run disable-mint:mainnet   # Disable on Monad Mainnet
```

### Status & Monitoring

```bash
npm run status                 # Check status on Monad Testnet (default)
npm run status:localhost       # Check on localhost
npm run status:testnet         # Check on Monad Testnet
npm run status:mainnet         # Check on Monad Mainnet
```

### Local Development

```bash
npm run node                   # Start local Hardhat node
```

---

## 📝 Step-by-Step Deployment

### Step 1: Prepare Environment

Create a `.env` file in the project root:

```env
# Private key for deployment (NEVER commit this!)
PRIVATE_KEY=your_private_key_here_without_0x_prefix

# Monad Network RPC URLs
MONAD_TESTNET_RPC_URL=https://testnet-rpc.monad.xyz
MONAD_RPC_URL=https://rpc.monad.xyz
```

### Step 2: Compile Contracts

```bash
npm run compile
```

This will compile your Solidity contracts and generate artifacts.

### Step 3: Deploy Contract

For Monad Testnet (recommended for testing):

```bash
npm run deploy:testnet
# or simply
npm run deploy
```

For Monad Mainnet:

```bash
npm run deploy:mainnet
```

Output example:

```
🚀 Deploying Fukunad NFT Contract...

📝 Deploying with account: 0x1234...5678
💰 Account balance: 1.5 ETH

⏳ Deploying contract...
✅ FukunadNFT deployed successfully!
📍 Contract address: 0xabcd...ef01
👑 Contract owner: 0x1234...5678

📄 Deployment info saved to deployment-info.json
```

### Step 4: Setup Rank URIs

**IMPORTANT:** Before running setup, edit `scripts/setup.js` and update the `rankURIs` array with your actual IPFS metadata URIs.

```javascript
const rankURIs = [
  "ipfs://QmYourBronzeHash/metadata.json", // BRONZE
  "ipfs://QmYourSilverHash/metadata.json", // SILVER
  "ipfs://QmYourGoldHash/metadata.json", // GOLD
  "ipfs://QmYourPlatinumHash/metadata.json", // PLATINUM
  "ipfs://QmYourDiamondHash/metadata.json", // DIAMOND
];
```

Then run:

```bash
npm run setup:testnet
# or simply
npm run setup
```

### Step 5: Assign Ranks to Users

Edit `scripts/set-ranks.js` and configure the `USERS_AND_RANKS` array:

```javascript
const USERS_AND_RANKS = [
  { address: "0x1111111111111111111111111111111111111111", rank: 1 }, // BRONZE
  { address: "0x2222222222222222222222222222222222222222", rank: 2 }, // SILVER
  { address: "0x3333333333333333333333333333333333333333", rank: 3 }, // GOLD
  { address: "0x4444444444444444444444444444444444444444", rank: 4 }, // PLATINUM
  { address: "0x5555555555555555555555555555555555555555", rank: 5 }, // DIAMOND
];
```

Then run:

```bash
npm run set-ranks:testnet
# or simply
npm run set-ranks
```

### Step 6: Enable Minting

```bash
npm run enable-mint:testnet
# or simply
npm run enable-mint
```

Output:

```
🔓 Enabling Minting for Fukunad NFT...

📊 Current Status:
   Mint Enabled: No ✗

🔍 Pre-flight checks...
   ✓ BRONZE URI set
   ✓ SILVER URI set
   ✓ GOLD URI set
   ✓ PLATINUM URI set
   ✓ DIAMOND URI set
   ✅ All URIs configured

⏳ Enabling minting...
✅ Minting enabled successfully!

🎉 CONTRACT IS READY FOR MINTING!
```

### Step 7: Verify Contract on Monad Explorer (Optional but Recommended)

Visit the Monad Block Explorer to verify your contract:

- Testnet: https://explorer-testnet.monad.xyz
- Mainnet: https://explorer.monad.xyz

Find your contract address from `deployment-info.json` and verify it on the explorer.

---

## ⚙️ Configuration

### Rank Values

```
0 = NONE (unranked, auto-assigns to BRONZE on mint)
1 = BRONZE
2 = SILVER
3 = GOLD
4 = PLATINUM
5 = DIAMOND
```

### Metadata Format

Each rank should have a metadata JSON file following the ERC721 standard:

```json
{
  "name": "Fukunad NFT - Gold #1",
  "description": "A Gold tier NFT from Fukunad Collection",
  "image": "ipfs://QmImageHash/gold.png",
  "attributes": [
    {
      "trait_type": "Rank",
      "value": "GOLD"
    },
    {
      "trait_type": "Rarity",
      "value": "Rare"
    }
  ]
}
```

---

## 🌐 Network Setup

### Hardhat Config

Your `hardhat.config.js` is configured for Monad networks:

```javascript
require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
    },
    monadTestnet: {
      url: process.env.MONAD_TESTNET_RPC_URL,
      accounts: [process.env.PRIVATE_KEY],
      chainId: 10143,
      gasPrice: "auto",
    },
    monad: {
      url: process.env.MONAD_RPC_URL,
      accounts: [process.env.PRIVATE_KEY],
      chainId: 143,
      gasPrice: "auto",
    },
  },
};
```

---

## ✅ Verification

### Check Contract Status

```bash
npm run status:testnet
# or simply
npm run status
```

Output:

```
📊 Fukunad NFT Contract Status

📝 Contract Information:
════════════════════════════════════════════════════════════
   Address: 0xabcd...ef01
   Network: monadTestnet
   Deployed: 1/15/2024, 10:30:00 AM

👑 Ownership:
════════════════════════════════════════════════════════════
   Owner: 0x1234...5678

⚙️  Configuration:
════════════════════════════════════════════════════════════
   Mint Enabled: Yes ✅
   Total Supply: 0 NFTs

📦 Rank URIs:
════════════════════════════════════════════════════════════
   BRONZE: ✅
      ipfs://QmBronze.../metadata.json
   SILVER: ✅
      ipfs://QmSilver.../metadata.json
   GOLD: ✅
      ipfs://QmGold.../metadata.json
   PLATINUM: ✅
      ipfs://QmPlatinum.../metadata.json
   DIAMOND: ✅
      ipfs://QmDiamond.../metadata.json

📋 Status Summary:
════════════════════════════════════════════════════════════
   ✅ Contract is ready for minting!
```

---

## 🔒 Security Checklist

Before Monad Mainnet deployment:

- [ ] Test all functions on Monad Testnet
- [ ] Verify contract on Monad Explorer
- [ ] Audit smart contract code
- [ ] Test with multiple user addresses
- [ ] Verify all rank URIs are correct
- [ ] Test mint functionality with different ranks
- [ ] Test disable/enable mint functionality
- [ ] Secure your private keys (use hardware wallet for mainnet)
- [ ] Set up multi-sig for owner address (recommended)
- [ ] Document all admin operations
- [ ] Ensure sufficient MONAD for gas fees

---

## 🐛 Troubleshooting

### "deployment-info.json not found"

Run `npm run deploy` first.

### "You are not the contract owner"

Make sure you're using the same account that deployed the contract.

### "URI not set for this rank"

Run `npm run setup` to configure rank URIs.

### "Minting is not enabled"

Run `npm run enable-mint` to enable minting.

### "Arrays length mismatch"

In `set-ranks.js`, ensure each address has a corresponding rank.

---

## 📞 Support

For issues or questions:

1. Check the main README.md
2. Review contract documentation
3. Check Monad documentation: https://docs.monad.xyz
4. Check Hardhat documentation: https://hardhat.org/
5. Review OpenZeppelin docs: https://docs.openzeppelin.com/

---

**Remember:** Always test on Monad Testnet before deploying to Monad Mainnet!
