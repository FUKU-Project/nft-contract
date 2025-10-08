# Fukunad NFT Contract

> An ERC-721 NFT smart contract with a tier-based ranking system, built on OpenZeppelin standards and optimized for Monad blockchain.

[![Solidity](https://img.shields.io/badge/Solidity-0.8.20-blue)](https://soliditylang.org/)
[![OpenZeppelin](https://img.shields.io/badge/OpenZeppelin-5.4.0-blue)](https://openzeppelin.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 🎯 Overview

**Fukunad NFT** is a sophisticated ERC-721 smart contract featuring a unique tier-based ranking system. Designed for fair distribution and community engagement, the contract ensures each user can mint exactly one NFT, with automatic tier assignment for unranked users.

### Key Features

- ✅ **ERC-721 Standard Compliant** - Full compatibility with the ERC-721 token standard
- ✅ **5-Tier Ranking System** - Bronze, Silver, Gold, Platinum, and Diamond tiers
- ✅ **One NFT Per Address** - Fair distribution with single mint enforcement
- ✅ **Unlimited Supply** - No maximum cap on total NFT supply
- ✅ **Auto-Assign Bronze** - Unranked users automatically receive Bronze tier
- ✅ **Owner Controls** - Comprehensive admin functions for management
- ✅ **Rank-Specific Metadata** - Unique metadata URI for each tier
- ✅ **Gas Optimized** - Batch operations for efficient on-chain execution
- ✅ **Fully Auditable** - Complete NatSpec documentation for security audits

---

## 🏆 Ranking System

The contract implements a 5-tier ranking system to classify NFTs and their holders:

| Rank ID | Tier     | Description    | Default       |
| ------- | -------- | -------------- | ------------- |
| 0       | NONE     | Unranked       | Auto → Bronze |
| 1       | BRONZE   | Entry Tier     | ✓             |
| 2       | SILVER   | Common Tier    |               |
| 3       | GOLD     | Rare Tier      |               |
| 4       | PLATINUM | Epic Tier      |               |
| 5       | DIAMOND  | Legendary Tier |               |

**Note:** Users with rank `NONE` will automatically be assigned `BRONZE` upon minting.

---

## 🚀 Quick Start

### Prerequisites

```bash
node >= 16.0.0
npm >= 8.0.0
```

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd nft-contract

# Install dependencies
npm install

# Copy environment file
cp env.example .env
# Edit .env with your private key and RPC URLs

# Compile contracts
npm run compile
```

### Deployment

```bash
# Deploy to Monad Testnet
npm run deploy

# Or deploy to Monad Mainnet
npm run deploy:mainnet
```

For detailed deployment instructions, see [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md).

---

## 📋 Contract Architecture

### Core Components

**State Variables:**

- Token ID counter (sequential, starts at 1)
- User mint status tracking (one mint per address)
- User rank assignments (address → rank mapping)
- Token rank mappings (token ID → rank mapping)
- Rank metadata URIs (rank → URI mapping)
- Global mint status (enabled/disabled)

**Security Features:**

- Ownable access control (OpenZeppelin)
- One-mint-per-address enforcement
- Input validation on all functions
- Reentrancy protection (inherited from ERC721)
- Event emissions for all state changes

---

## 🎨 Use Cases

### For Project Owners

- **Community Rewards**: Assign higher tiers to active community members
- **Tiered Access**: Grant different benefits based on NFT tier
- **Promotional Campaigns**: Mint custom NFTs for marketing
- **Fair Launch**: Enable public minting with automatic Bronze assignment
- **Airdrops**: Batch mint to multiple recipients efficiently

### For NFT Holders

- **Tier-Based Benefits**: Access exclusive features based on rank
- **Tradeable Assets**: Standard ERC-721 compatibility with all marketplaces
- **Provable Rarity**: On-chain rank data verifiable by anyone
- **Single Ownership**: One NFT per address ensures fair distribution

---

## 📊 Contract Functions

### Owner Functions

| Function            | Description                                    |
| ------------------- | ---------------------------------------------- |
| `setUserRank`       | Assign rank to a single user                   |
| `setBatchUserRanks` | Assign ranks to multiple users (gas-efficient) |
| `setRankURI`        | Set metadata URI for a specific rank           |
| `setAllRankURIs`    | Set metadata URIs for all ranks at once        |
| `setMintEnabled`    | Enable or disable public minting               |
| `ownerMint`         | Mint NFT with specific rank to any address     |
| `ownerMintCustom`   | Mint NFT with custom URI (no rank)             |
| `ownerBatchMint`    | Batch mint to multiple addresses               |

### Public Functions

| Function       | Description                              |
| -------------- | ---------------------------------------- |
| `mint`         | Mint NFT based on caller's assigned rank |
| `burn`         | Burn (destroy) owned NFT                 |
| `transferFrom` | Transfer NFT to another address          |
| `approve`      | Approve address to transfer NFT          |

### View Functions

| Function        | Description                     |
| --------------- | ------------------------------- |
| `getUserRank`   | Get rank assigned to an address |
| `getTokenRank`  | Get rank of a specific token    |
| `hasUserMinted` | Check if address has minted     |
| `getRankURI`    | Get metadata URI for a rank     |
| `totalSupply`   | Get total number of minted NFTs |
| `balanceOf`     | Get NFT balance of an address   |
| `ownerOf`       | Get owner of a specific token   |
| `tokenURI`      | Get metadata URI of a token     |

---

## 🌐 Network Support

### Monad Blockchain

This contract is optimized for deployment on Monad blockchain:

**Monad Testnet**

- Chain ID: `10143`
- RPC URL: `https://testnet-rpc.monad.xyz`
- Explorer: https://explorer-testnet.monad.xyz

**Monad Mainnet**

- Chain ID: `143`
- RPC URL: `https://rpc.monad.xyz`
- Explorer: https://explorer.monad.xyz

---

## 📦 Project Structure

```
nft-contract/
├── contracts/
│   └── Fuku-NFT.sol          # Main NFT contract
├── scripts/
│   ├── deploy.js              # Deployment script
│   ├── setup.js               # Rank URI setup
│   ├── set-ranks.js           # User rank assignment
│   ├── enable-mint.js         # Mint control
│   └── status.js              # Contract status checker
├── hardhat.config.js          # Hardhat configuration
├── package.json               # NPM scripts & dependencies
├── env.example                # Environment variables template
├── DEPLOYMENT_GUIDE.md        # Detailed deployment guide
└── README.md                  # This file
```

---

## 🔒 Security

### Audit Status

This contract follows OpenZeppelin security standards and includes:

- ✅ Full NatSpec documentation for audit readability
- ✅ Input validation on all public/external functions
- ✅ Access control via OpenZeppelin's Ownable
- ✅ Reentrancy protection via OpenZeppelin's ERC721
- ✅ One-mint-per-address prevention mechanism
- ✅ Event emissions for transparency

### Best Practices

- Always test thoroughly on testnet before mainnet deployment
- Verify contract source code on block explorer
- Consider multi-signature wallet for owner address
- Store private keys securely (use hardware wallet for mainnet)
- Monitor events and contract state regularly

---

## 🛠️ Development

### Available Scripts

```bash
# Compilation
npm run compile        # Compile smart contracts
npm run clean          # Clean artifacts

# Testing
npm run test           # Run test suite
npm run coverage       # Generate coverage report

# Deployment (Monad Testnet)
npm run deploy         # Deploy contract
npm run setup          # Setup rank URIs
npm run set-ranks      # Assign user ranks
npm run enable-mint    # Enable minting
npm run status         # Check contract status

# Deployment (Monad Mainnet)
npm run deploy:mainnet
npm run setup:mainnet
npm run set-ranks:mainnet
npm run enable-mint:mainnet
npm run status:mainnet

# Local Development
npm run deploy:localhost
npm run node           # Start local Hardhat node
```

For complete deployment workflow, refer to [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md).

---

## 📚 Documentation

- **[Deployment Guide](DEPLOYMENT_GUIDE.md)** - Step-by-step deployment instructions
- **[Contract Documentation](contracts/Fuku-NFT.sol)** - Full NatSpec documentation in source code
- **[Monad Docs](https://docs.monad.xyz)** - Official Monad blockchain documentation
- **[OpenZeppelin Docs](https://docs.openzeppelin.com/)** - ERC-721 standard documentation

---

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- Built with [OpenZeppelin Contracts](https://openzeppelin.com/contracts/)
- Developed using [Hardhat](https://hardhat.org/)
- Optimized for [Monad Blockchain](https://monad.xyz/)

---

## 📞 Support

For questions, issues, or contributions:

- 📖 Read the [Deployment Guide](DEPLOYMENT_GUIDE.md)
- 🐛 Open an [Issue](../../issues)
- 💬 Join our community discussions
- 📧 Contact the development team

---

**Built with ❤️ for the Monad ecosystem**
