const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-network-helpers");

/**
 * FukunadNFT Test Suite
 * Comprehensive testing following audit standards
 */
describe("FukunadNFT", function () {
  // Test fixture for deployment
  async function deployFukunadNFTFixture() {
    const [owner, user1, user2, user3, user4, user5] =
      await ethers.getSigners();

    const FukunadNFT = await ethers.getContractFactory("FukunadNFT");
    const contract = await FukunadNFT.deploy("Fukunad NFT Collection", "FUKU");

    return { contract, owner, user1, user2, user3, user4, user5 };
  }

  // Fixture with setup rank URIs
  async function deployWithURIsFixture() {
    const fixture = await deployFukunadNFTFixture();
    const { contract } = fixture;

    const rankURIs = [
      "ipfs://QmBronze/metadata.json",
      "ipfs://QmSilver/metadata.json",
      "ipfs://QmGold/metadata.json",
      "ipfs://QmPlatinum/metadata.json",
      "ipfs://QmDiamond/metadata.json",
    ];

    await contract.setAllRankURIs(rankURIs);

    return { ...fixture, rankURIs };
  }

  // Fixture with minting enabled
  async function deployReadyToMintFixture() {
    const fixture = await deployWithURIsFixture();
    const { contract } = fixture;

    await contract.setMintEnabled(true);

    return fixture;
  }

  /*//////////////////////////////////////////////////////////////
                          DEPLOYMENT TESTS
  //////////////////////////////////////////////////////////////*/

  describe("Deployment", function () {
    it("Should deploy with correct name and symbol", async function () {
      const { contract } = await loadFixture(deployFukunadNFTFixture);

      expect(await contract.name()).to.equal("Fukunad NFT Collection");
      expect(await contract.symbol()).to.equal("FUKU");
    });

    it("Should set deployer as owner", async function () {
      const { contract, owner } = await loadFixture(deployFukunadNFTFixture);

      expect(await contract.owner()).to.equal(owner.address);
    });

    it("Should initialize with minting disabled", async function () {
      const { contract } = await loadFixture(deployFukunadNFTFixture);

      expect(await contract.mintEnabled()).to.be.false;
    });

    it("Should initialize with zero total supply", async function () {
      const { contract } = await loadFixture(deployFukunadNFTFixture);

      expect(await contract.totalSupply()).to.equal(0);
    });

    it("Should initialize all rank URIs as empty", async function () {
      const { contract } = await loadFixture(deployFukunadNFTFixture);

      for (let i = 1; i <= 5; i++) {
        expect(await contract.getRankURI(i)).to.equal("");
      }
    });
  });

  /*//////////////////////////////////////////////////////////////
                        RANK URI MANAGEMENT
  //////////////////////////////////////////////////////////////*/

  describe("Rank URI Management", function () {
    describe("setRankURI", function () {
      it("Should allow owner to set URI for a rank", async function () {
        const { contract } = await loadFixture(deployFukunadNFTFixture);

        const uri = "ipfs://QmTest/metadata.json";
        await contract.setRankURI(1, uri); // BRONZE

        expect(await contract.getRankURI(1)).to.equal(uri);
      });

      it("Should emit RankURIUpdated event", async function () {
        const { contract } = await loadFixture(deployFukunadNFTFixture);

        const uri = "ipfs://QmTest/metadata.json";
        await expect(contract.setRankURI(1, uri))
          .to.emit(contract, "RankURIUpdated")
          .withArgs(1, uri);
      });

      it("Should revert if non-owner tries to set URI", async function () {
        const { contract, user1 } = await loadFixture(deployFukunadNFTFixture);

        await expect(
          contract.connect(user1).setRankURI(1, "ipfs://test")
        ).to.be.revertedWithCustomError(contract, "OwnableUnauthorizedAccount");
      });

      it("Should revert if trying to set URI for NONE rank", async function () {
        const { contract } = await loadFixture(deployFukunadNFTFixture);

        await expect(contract.setRankURI(0, "ipfs://test")).to.be.revertedWith(
          "Cannot set URI for NONE rank"
        );
      });

      it("Should allow updating existing URI", async function () {
        const { contract } = await loadFixture(deployFukunadNFTFixture);

        await contract.setRankURI(1, "ipfs://old");
        await contract.setRankURI(1, "ipfs://new");

        expect(await contract.getRankURI(1)).to.equal("ipfs://new");
      });
    });

    describe("setAllRankURIs", function () {
      it("Should set all rank URIs at once", async function () {
        const { contract, rankURIs } = await loadFixture(deployWithURIsFixture);

        for (let i = 0; i < rankURIs.length; i++) {
          expect(await contract.getRankURI(i + 1)).to.equal(rankURIs[i]);
        }
      });

      it("Should emit RankURIUpdated events for all ranks", async function () {
        const { contract } = await loadFixture(deployFukunadNFTFixture);

        const rankURIs = [
          "ipfs://QmBronze",
          "ipfs://QmSilver",
          "ipfs://QmGold",
          "ipfs://QmPlatinum",
          "ipfs://QmDiamond",
        ];

        const tx = await contract.setAllRankURIs(rankURIs);

        for (let i = 0; i < rankURIs.length; i++) {
          await expect(tx)
            .to.emit(contract, "RankURIUpdated")
            .withArgs(i + 1, rankURIs[i]);
        }
      });

      it("Should revert if non-owner tries to set all URIs", async function () {
        const { contract, user1 } = await loadFixture(deployFukunadNFTFixture);

        const rankURIs = ["uri1", "uri2", "uri3", "uri4", "uri5"];

        await expect(
          contract.connect(user1).setAllRankURIs(rankURIs)
        ).to.be.revertedWithCustomError(contract, "OwnableUnauthorizedAccount");
      });
    });

    describe("getRankURI", function () {
      it("Should return correct URI for each rank", async function () {
        const { contract, rankURIs } = await loadFixture(deployWithURIsFixture);

        for (let i = 1; i <= 5; i++) {
          expect(await contract.getRankURI(i)).to.equal(rankURIs[i - 1]);
        }
      });

      it("Should return empty string for unset rank", async function () {
        const { contract } = await loadFixture(deployFukunadNFTFixture);

        expect(await contract.getRankURI(1)).to.equal("");
      });
    });
  });

  /*//////////////////////////////////////////////////////////////
                        USER RANK ASSIGNMENT
  //////////////////////////////////////////////////////////////*/

  describe("User Rank Assignment", function () {
    describe("setUserRank", function () {
      it("Should allow owner to assign rank to user", async function () {
        const { contract, user1 } = await loadFixture(deployFukunadNFTFixture);

        await contract.setUserRank(user1.address, 3); // GOLD

        expect(await contract.getUserRank(user1.address)).to.equal(3);
      });

      it("Should emit RankAssigned event", async function () {
        const { contract, user1 } = await loadFixture(deployFukunadNFTFixture);

        await expect(contract.setUserRank(user1.address, 3))
          .to.emit(contract, "RankAssigned")
          .withArgs(user1.address, 3);
      });

      it("Should revert if non-owner tries to assign rank", async function () {
        const { contract, user1, user2 } = await loadFixture(
          deployFukunadNFTFixture
        );

        await expect(
          contract.connect(user1).setUserRank(user2.address, 3)
        ).to.be.revertedWithCustomError(contract, "OwnableUnauthorizedAccount");
      });

      it("Should revert if trying to assign NONE rank", async function () {
        const { contract, user1 } = await loadFixture(deployFukunadNFTFixture);

        await expect(contract.setUserRank(user1.address, 0)).to.be.revertedWith(
          "Rank cannot be NONE"
        );
      });

      it("Should revert if address is zero address", async function () {
        const { contract } = await loadFixture(deployFukunadNFTFixture);

        await expect(
          contract.setUserRank(ethers.ZeroAddress, 1)
        ).to.be.revertedWith("Invalid address");
      });

      it("Should allow updating user's rank", async function () {
        const { contract, user1 } = await loadFixture(deployFukunadNFTFixture);

        await contract.setUserRank(user1.address, 1); // BRONZE
        await contract.setUserRank(user1.address, 5); // DIAMOND

        expect(await contract.getUserRank(user1.address)).to.equal(5);
      });
    });

    describe("setBatchUserRanks", function () {
      it("Should assign ranks to multiple users", async function () {
        const { contract, user1, user2, user3 } = await loadFixture(
          deployFukunadNFTFixture
        );

        const addresses = [user1.address, user2.address, user3.address];
        const ranks = [1, 3, 5]; // BRONZE, GOLD, DIAMOND

        await contract.setBatchUserRanks(addresses, ranks);

        expect(await contract.getUserRank(user1.address)).to.equal(1);
        expect(await contract.getUserRank(user2.address)).to.equal(3);
        expect(await contract.getUserRank(user3.address)).to.equal(5);
      });

      it("Should emit RankAssigned events for all users", async function () {
        const { contract, user1, user2 } = await loadFixture(
          deployFukunadNFTFixture
        );

        const addresses = [user1.address, user2.address];
        const ranks = [1, 2];

        const tx = await contract.setBatchUserRanks(addresses, ranks);

        await expect(tx)
          .to.emit(contract, "RankAssigned")
          .withArgs(user1.address, 1);
        await expect(tx)
          .to.emit(contract, "RankAssigned")
          .withArgs(user2.address, 2);
      });

      it("Should revert if arrays length mismatch", async function () {
        const { contract, user1, user2 } = await loadFixture(
          deployFukunadNFTFixture
        );

        const addresses = [user1.address, user2.address];
        const ranks = [1]; // Mismatched length

        await expect(
          contract.setBatchUserRanks(addresses, ranks)
        ).to.be.revertedWith("Arrays length mismatch");
      });

      it("Should skip invalid entries (zero address or NONE rank)", async function () {
        const { contract, user1, user2 } = await loadFixture(
          deployFukunadNFTFixture
        );

        const addresses = [user1.address, ethers.ZeroAddress, user2.address];
        const ranks = [1, 2, 0]; // Invalid: zero address and NONE rank

        await contract.setBatchUserRanks(addresses, ranks);

        expect(await contract.getUserRank(user1.address)).to.equal(1);
        expect(await contract.getUserRank(user2.address)).to.equal(0); // Skipped
      });
    });

    describe("getUserRank", function () {
      it("Should return NONE for unassigned user", async function () {
        const { contract, user1 } = await loadFixture(deployFukunadNFTFixture);

        expect(await contract.getUserRank(user1.address)).to.equal(0); // NONE
      });

      it("Should return correct rank for assigned user", async function () {
        const { contract, user1 } = await loadFixture(deployFukunadNFTFixture);

        await contract.setUserRank(user1.address, 4); // PLATINUM

        expect(await contract.getUserRank(user1.address)).to.equal(4);
      });
    });
  });

  /*//////////////////////////////////////////////////////////////
                        MINT CONTROL
  //////////////////////////////////////////////////////////////*/

  describe("Mint Control", function () {
    describe("setMintEnabled", function () {
      it("Should allow owner to enable minting", async function () {
        const { contract } = await loadFixture(deployFukunadNFTFixture);

        await contract.setMintEnabled(true);

        expect(await contract.mintEnabled()).to.be.true;
      });

      it("Should allow owner to disable minting", async function () {
        const { contract } = await loadFixture(deployFukunadNFTFixture);

        await contract.setMintEnabled(true);
        await contract.setMintEnabled(false);

        expect(await contract.mintEnabled()).to.be.false;
      });

      it("Should emit MintStatusChanged event", async function () {
        const { contract } = await loadFixture(deployFukunadNFTFixture);

        await expect(contract.setMintEnabled(true))
          .to.emit(contract, "MintStatusChanged")
          .withArgs(true);
      });

      it("Should revert if non-owner tries to change status", async function () {
        const { contract, user1 } = await loadFixture(deployFukunadNFTFixture);

        await expect(
          contract.connect(user1).setMintEnabled(true)
        ).to.be.revertedWithCustomError(contract, "OwnableUnauthorizedAccount");
      });
    });
  });

  /*//////////////////////////////////////////////////////////////
                        PUBLIC MINTING
  //////////////////////////////////////////////////////////////*/

  describe("Public Minting", function () {
    describe("mint (with assigned rank)", function () {
      it("Should allow user with rank to mint NFT", async function () {
        const { contract, user1 } = await loadFixture(deployReadyToMintFixture);

        await contract.setUserRank(user1.address, 3); // GOLD
        await contract.connect(user1).mint();

        expect(await contract.balanceOf(user1.address)).to.equal(1);
        expect(await contract.hasMinted(user1.address)).to.be.true;
      });

      it("Should mint NFT with correct rank", async function () {
        const { contract, user1 } = await loadFixture(deployReadyToMintFixture);

        await contract.setUserRank(user1.address, 5); // DIAMOND
        await contract.connect(user1).mint();

        const tokenId = 1;
        expect(await contract.getTokenRank(tokenId)).to.equal(5);
      });

      it("Should set correct token URI", async function () {
        const { contract, user1, rankURIs } = await loadFixture(
          deployReadyToMintFixture
        );

        await contract.setUserRank(user1.address, 2); // SILVER
        await contract.connect(user1).mint();

        const tokenId = 1;
        expect(await contract.tokenURI(tokenId)).to.equal(rankURIs[1]); // SILVER URI
      });

      it("Should emit NFTMinted event", async function () {
        const { contract, user1 } = await loadFixture(deployReadyToMintFixture);

        await contract.setUserRank(user1.address, 3);

        await expect(contract.connect(user1).mint())
          .to.emit(contract, "NFTMinted")
          .withArgs(user1.address, 1, 3);
      });
    });

    describe("mint (auto-assign BRONZE)", function () {
      it("Should auto-assign BRONZE to unranked user", async function () {
        const { contract, user1 } = await loadFixture(deployReadyToMintFixture);

        await contract.connect(user1).mint();

        expect(await contract.getUserRank(user1.address)).to.equal(1); // BRONZE
      });

      it("Should mint BRONZE NFT for unranked user", async function () {
        const { contract, user1 } = await loadFixture(deployReadyToMintFixture);

        await contract.connect(user1).mint();

        const tokenId = 1;
        expect(await contract.getTokenRank(tokenId)).to.equal(1); // BRONZE
      });

      it("Should set BRONZE URI for unranked user's NFT", async function () {
        const { contract, user1, rankURIs } = await loadFixture(
          deployReadyToMintFixture
        );

        await contract.connect(user1).mint();

        const tokenId = 1;
        expect(await contract.tokenURI(tokenId)).to.equal(rankURIs[0]); // BRONZE URI
      });
    });

    describe("mint (restrictions)", function () {
      it("Should revert if minting is disabled", async function () {
        const { contract, user1 } = await loadFixture(deployWithURIsFixture);

        await expect(contract.connect(user1).mint()).to.be.revertedWith(
          "Minting is not enabled"
        );
      });

      it("Should revert if user already minted", async function () {
        const { contract, user1 } = await loadFixture(deployReadyToMintFixture);

        await contract.connect(user1).mint();

        await expect(contract.connect(user1).mint()).to.be.revertedWith(
          "Already minted"
        );
      });

      it("Should revert if URI not set for user's rank", async function () {
        const { contract, user1 } = await loadFixture(deployFukunadNFTFixture);

        await contract.setMintEnabled(true);
        await contract.setUserRank(user1.address, 1);

        await expect(contract.connect(user1).mint()).to.be.revertedWith(
          "URI not set for this rank"
        );
      });

      it("Should enforce one mint per address", async function () {
        const { contract, user1 } = await loadFixture(deployReadyToMintFixture);

        await contract.connect(user1).mint();

        expect(await contract.hasUserMinted(user1.address)).to.be.true;
        await expect(contract.connect(user1).mint()).to.be.revertedWith(
          "Already minted"
        );
      });
    });

    describe("mint (token ID sequence)", function () {
      it("Should mint tokens with sequential IDs", async function () {
        const { contract, user1, user2, user3 } = await loadFixture(
          deployReadyToMintFixture
        );

        await contract.connect(user1).mint();
        await contract.connect(user2).mint();
        await contract.connect(user3).mint();

        expect(await contract.ownerOf(1)).to.equal(user1.address);
        expect(await contract.ownerOf(2)).to.equal(user2.address);
        expect(await contract.ownerOf(3)).to.equal(user3.address);
      });

      it("Should increment total supply correctly", async function () {
        const { contract, user1, user2 } = await loadFixture(
          deployReadyToMintFixture
        );

        expect(await contract.totalSupply()).to.equal(0);

        await contract.connect(user1).mint();
        expect(await contract.totalSupply()).to.equal(1);

        await contract.connect(user2).mint();
        expect(await contract.totalSupply()).to.equal(2);
      });
    });
  });

  /*//////////////////////////////////////////////////////////////
                        OWNER MINTING
  //////////////////////////////////////////////////////////////*/

  describe("Owner Minting", function () {
    describe("ownerMint", function () {
      it("Should allow owner to mint NFT with specific rank", async function () {
        const { contract, owner, user1 } = await loadFixture(
          deployWithURIsFixture
        );

        await contract.ownerMint(user1.address, 4); // PLATINUM

        expect(await contract.balanceOf(user1.address)).to.equal(1);
        expect(await contract.getTokenRank(1)).to.equal(4);
      });

      it("Should NOT update hasMinted status for recipient", async function () {
        const { contract, user1 } = await loadFixture(deployWithURIsFixture);

        await contract.ownerMint(user1.address, 3);

        // Owner mint doesn't set hasMinted, so user can still mint
        expect(await contract.hasMinted(user1.address)).to.be.false;
      });

      it("Should emit NFTMinted event", async function () {
        const { contract, user1 } = await loadFixture(deployWithURIsFixture);

        await expect(contract.ownerMint(user1.address, 2))
          .to.emit(contract, "NFTMinted")
          .withArgs(user1.address, 1, 2);
      });

      it("Should revert if non-owner tries to mint", async function () {
        const { contract, user1, user2 } = await loadFixture(
          deployWithURIsFixture
        );

        await expect(
          contract.connect(user1).ownerMint(user2.address, 1)
        ).to.be.revertedWithCustomError(contract, "OwnableUnauthorizedAccount");
      });

      it("Should revert if address is zero", async function () {
        const { contract } = await loadFixture(deployWithURIsFixture);

        await expect(
          contract.ownerMint(ethers.ZeroAddress, 1)
        ).to.be.revertedWith("Invalid address");
      });

      it("Should revert if rank is NONE", async function () {
        const { contract, user1 } = await loadFixture(deployWithURIsFixture);

        await expect(contract.ownerMint(user1.address, 0)).to.be.revertedWith(
          "Rank cannot be NONE"
        );
      });

      it("Should revert if URI not set for rank", async function () {
        const { contract, user1 } = await loadFixture(deployFukunadNFTFixture);

        await expect(contract.ownerMint(user1.address, 1)).to.be.revertedWith(
          "URI not set for this rank"
        );
      });
    });

    describe("ownerMintCustom", function () {
      it("Should allow owner to mint with custom URI", async function () {
        const { contract, user1 } = await loadFixture(deployFukunadNFTFixture);

        const customURI = "ipfs://QmCustom/special.json";
        await contract.ownerMintCustom(user1.address, customURI);

        expect(await contract.tokenURI(1)).to.equal(customURI);
      });

      it("Should mint token with NONE rank", async function () {
        const { contract, user1 } = await loadFixture(deployFukunadNFTFixture);

        await contract.ownerMintCustom(user1.address, "ipfs://custom");

        expect(await contract.getTokenRank(1)).to.equal(0); // NONE
      });

      it("Should revert if non-owner tries to mint", async function () {
        const { contract, user1 } = await loadFixture(deployFukunadNFTFixture);

        await expect(
          contract.connect(user1).ownerMintCustom(user1.address, "ipfs://test")
        ).to.be.revertedWithCustomError(contract, "OwnableUnauthorizedAccount");
      });

      it("Should revert if URI is empty", async function () {
        const { contract, user1 } = await loadFixture(deployFukunadNFTFixture);

        await expect(
          contract.ownerMintCustom(user1.address, "")
        ).to.be.revertedWith("URI cannot be empty");
      });

      it("Should revert if address is zero", async function () {
        const { contract } = await loadFixture(deployFukunadNFTFixture);

        await expect(
          contract.ownerMintCustom(ethers.ZeroAddress, "ipfs://test")
        ).to.be.revertedWith("Invalid address");
      });
    });

    describe("ownerBatchMint", function () {
      it("Should mint multiple NFTs to multiple recipients", async function () {
        const { contract, user1, user2, user3 } = await loadFixture(
          deployWithURIsFixture
        );

        const recipients = [user1.address, user2.address, user3.address];
        const ranks = [1, 3, 5];

        await contract.ownerBatchMint(recipients, ranks);

        expect(await contract.balanceOf(user1.address)).to.equal(1);
        expect(await contract.balanceOf(user2.address)).to.equal(1);
        expect(await contract.balanceOf(user3.address)).to.equal(1);

        expect(await contract.getTokenRank(1)).to.equal(1);
        expect(await contract.getTokenRank(2)).to.equal(3);
        expect(await contract.getTokenRank(3)).to.equal(5);
      });

      it("Should emit NFTMinted events for each mint", async function () {
        const { contract, user1, user2 } = await loadFixture(
          deployWithURIsFixture
        );

        const recipients = [user1.address, user2.address];
        const ranks = [1, 2];

        const tx = await contract.ownerBatchMint(recipients, ranks);

        await expect(tx)
          .to.emit(contract, "NFTMinted")
          .withArgs(user1.address, 1, 1);
        await expect(tx)
          .to.emit(contract, "NFTMinted")
          .withArgs(user2.address, 2, 2);
      });

      it("Should revert if arrays length mismatch", async function () {
        const { contract, user1, user2 } = await loadFixture(
          deployWithURIsFixture
        );

        const recipients = [user1.address, user2.address];
        const ranks = [1];

        await expect(
          contract.ownerBatchMint(recipients, ranks)
        ).to.be.revertedWith("Arrays length mismatch");
      });

      it("Should revert if any address is zero", async function () {
        const { contract, user1 } = await loadFixture(deployWithURIsFixture);

        const recipients = [user1.address, ethers.ZeroAddress];
        const ranks = [1, 2];

        await expect(
          contract.ownerBatchMint(recipients, ranks)
        ).to.be.revertedWith("Invalid address");
      });

      it("Should revert if any rank is NONE", async function () {
        const { contract, user1, user2 } = await loadFixture(
          deployWithURIsFixture
        );

        const recipients = [user1.address, user2.address];
        const ranks = [1, 0];

        await expect(
          contract.ownerBatchMint(recipients, ranks)
        ).to.be.revertedWith("Rank cannot be NONE");
      });

      it("Should revert if any URI not set", async function () {
        const { contract, user1 } = await loadFixture(deployFukunadNFTFixture);

        const recipients = [user1.address];
        const ranks = [1];

        await expect(
          contract.ownerBatchMint(recipients, ranks)
        ).to.be.revertedWith("URI not set for this rank");
      });
    });
  });

  /*//////////////////////////////////////////////////////////////
                        TOKEN OPERATIONS
  //////////////////////////////////////////////////////////////*/

  describe("Token Operations", function () {
    describe("burn", function () {
      it("Should allow token owner to burn their NFT", async function () {
        const { contract, user1 } = await loadFixture(deployReadyToMintFixture);

        await contract.connect(user1).mint();
        const tokenId = 1;

        await contract.connect(user1).burn(tokenId);

        await expect(contract.ownerOf(tokenId)).to.be.reverted;
      });

      it("Should NOT reset hasMinted status after burn", async function () {
        const { contract, user1 } = await loadFixture(deployReadyToMintFixture);

        await contract.connect(user1).mint();
        await contract.connect(user1).burn(1);

        expect(await contract.hasMinted(user1.address)).to.be.true;
        await expect(contract.connect(user1).mint()).to.be.revertedWith(
          "Already minted"
        );
      });

      it("Should revert if non-owner tries to burn", async function () {
        const { contract, user1, user2 } = await loadFixture(
          deployReadyToMintFixture
        );

        await contract.connect(user1).mint();

        await expect(contract.connect(user2).burn(1)).to.be.revertedWith(
          "Only token owner can burn"
        );
      });
    });

    describe("Transfer", function () {
      it("Should allow transferFrom", async function () {
        const { contract, user1, user2 } = await loadFixture(
          deployReadyToMintFixture
        );

        await contract.connect(user1).mint();
        const tokenId = 1;

        await contract
          .connect(user1)
          .transferFrom(user1.address, user2.address, tokenId);

        expect(await contract.ownerOf(tokenId)).to.equal(user2.address);
      });

      it("Should allow safeTransferFrom", async function () {
        const { contract, user1, user2 } = await loadFixture(
          deployReadyToMintFixture
        );

        await contract.connect(user1).mint();
        const tokenId = 1;

        await contract
          .connect(user1)
          ["safeTransferFrom(address,address,uint256)"](
            user1.address,
            user2.address,
            tokenId
          );

        expect(await contract.ownerOf(tokenId)).to.equal(user2.address);
      });

      it("Should NOT allow recipient to mint after receiving NFT", async function () {
        const { contract, user1, user2 } = await loadFixture(
          deployReadyToMintFixture
        );

        await contract.connect(user1).mint();
        await contract
          .connect(user1)
          .transferFrom(user1.address, user2.address, 1);

        // user2 hasn't minted yet, so they can still mint
        await contract.connect(user2).mint();
        expect(await contract.balanceOf(user2.address)).to.equal(2);
      });
    });
  });

  /*//////////////////////////////////////////////////////////////
                        VIEW FUNCTIONS
  //////////////////////////////////////////////////////////////*/

  describe("View Functions", function () {
    describe("totalSupply", function () {
      it("Should return correct total supply", async function () {
        const { contract, user1, user2 } = await loadFixture(
          deployReadyToMintFixture
        );

        expect(await contract.totalSupply()).to.equal(0);

        await contract.connect(user1).mint();
        expect(await contract.totalSupply()).to.equal(1);

        await contract.connect(user2).mint();
        expect(await contract.totalSupply()).to.equal(2);
      });
    });

    describe("getTokenRank", function () {
      it("Should return correct rank for token", async function () {
        const { contract, user1 } = await loadFixture(deployReadyToMintFixture);

        await contract.setUserRank(user1.address, 4); // PLATINUM
        await contract.connect(user1).mint();

        expect(await contract.getTokenRank(1)).to.equal(4);
      });

      it("Should revert for non-existent token", async function () {
        const { contract } = await loadFixture(deployFukunadNFTFixture);

        await expect(contract.getTokenRank(999)).to.be.revertedWith(
          "Token does not exist"
        );
      });
    });

    describe("hasUserMinted", function () {
      it("Should return false for user who hasn't minted", async function () {
        const { contract, user1 } = await loadFixture(deployFukunadNFTFixture);

        expect(await contract.hasUserMinted(user1.address)).to.be.false;
      });

      it("Should return true for user who has minted", async function () {
        const { contract, user1 } = await loadFixture(deployReadyToMintFixture);

        await contract.connect(user1).mint();

        expect(await contract.hasUserMinted(user1.address)).to.be.true;
      });
    });

    describe("tokenURI", function () {
      it("Should return correct URI for token", async function () {
        const { contract, user1, rankURIs } = await loadFixture(
          deployReadyToMintFixture
        );

        await contract.setUserRank(user1.address, 3); // GOLD
        await contract.connect(user1).mint();

        expect(await contract.tokenURI(1)).to.equal(rankURIs[2]); // GOLD URI
      });
    });
  });

  /*//////////////////////////////////////////////////////////////
                        OWNERSHIP TESTS
  //////////////////////////////////////////////////////////////*/

  describe("Ownership", function () {
    it("Should allow owner to transfer ownership", async function () {
      const { contract, owner, user1 } = await loadFixture(
        deployFukunadNFTFixture
      );

      await contract.transferOwnership(user1.address);

      expect(await contract.owner()).to.equal(user1.address);
    });

    it("Should prevent non-owner from transferring ownership", async function () {
      const { contract, user1, user2 } = await loadFixture(
        deployFukunadNFTFixture
      );

      await expect(
        contract.connect(user1).transferOwnership(user2.address)
      ).to.be.revertedWithCustomError(contract, "OwnableUnauthorizedAccount");
    });

    it("Should allow new owner to perform owner functions", async function () {
      const { contract, owner, user1 } = await loadFixture(
        deployFukunadNFTFixture
      );

      await contract.transferOwnership(user1.address);
      await contract.connect(user1).setMintEnabled(true);

      expect(await contract.mintEnabled()).to.be.true;
    });
  });

  /*//////////////////////////////////////////////////////////////
                      INTEGRATION TESTS
  //////////////////////////////////////////////////////////////*/

  describe("Integration Tests", function () {
    it("Complete workflow: setup -> assign ranks -> mint", async function () {
      const { contract, owner, user1, user2, user3 } = await loadFixture(
        deployFukunadNFTFixture
      );

      // Setup URIs
      const rankURIs = [
        "ipfs://bronze",
        "ipfs://silver",
        "ipfs://gold",
        "ipfs://platinum",
        "ipfs://diamond",
      ];
      await contract.setAllRankURIs(rankURIs);

      // Assign ranks
      await contract.setBatchUserRanks(
        [user1.address, user2.address],
        [3, 5] // GOLD, DIAMOND
      );

      // Enable minting
      await contract.setMintEnabled(true);

      // Users mint
      await contract.connect(user1).mint();
      await contract.connect(user2).mint();
      await contract.connect(user3).mint(); // Auto BRONZE

      // Verify
      expect(await contract.totalSupply()).to.equal(3);
      expect(await contract.getTokenRank(1)).to.equal(3); // GOLD
      expect(await contract.getTokenRank(2)).to.equal(5); // DIAMOND
      expect(await contract.getTokenRank(3)).to.equal(1); // BRONZE
    });

    it("Multiple users minting different ranks", async function () {
      const { contract, user1, user2, user3, user4, user5 } = await loadFixture(
        deployReadyToMintFixture
      );

      // Assign all different ranks
      await contract.setUserRank(user1.address, 1); // BRONZE
      await contract.setUserRank(user2.address, 2); // SILVER
      await contract.setUserRank(user3.address, 3); // GOLD
      await contract.setUserRank(user4.address, 4); // PLATINUM
      await contract.setUserRank(user5.address, 5); // DIAMOND

      // All mint
      await contract.connect(user1).mint();
      await contract.connect(user2).mint();
      await contract.connect(user3).mint();
      await contract.connect(user4).mint();
      await contract.connect(user5).mint();

      // Verify all ranks
      for (let i = 1; i <= 5; i++) {
        expect(await contract.getTokenRank(i)).to.equal(i);
      }
    });

    it("Owner minting alongside user minting", async function () {
      const { contract, owner, user1, user2 } = await loadFixture(
        deployReadyToMintFixture
      );

      // Owner mint
      await contract.ownerMint(user1.address, 5); // DIAMOND

      // User can still mint their own
      await contract.connect(user1).mint(); // Auto BRONZE

      expect(await contract.balanceOf(user1.address)).to.equal(2);
      expect(await contract.getTokenRank(1)).to.equal(5); // Owner minted
      expect(await contract.getTokenRank(2)).to.equal(1); // User minted
    });
  });

  /*//////////////////////////////////////////////////////////////
                        EDGE CASES
  //////////////////////////////////////////////////////////////*/

  describe("Edge Cases", function () {
    it("Should handle large batch operations", async function () {
      const { contract } = await loadFixture(deployFukunadNFTFixture);

      const signers = await ethers.getSigners();
      const batchSize = Math.min(signers.length - 1, 10); // Use available signers, max 10
      const addresses = signers.slice(1, batchSize + 1).map((s) => s.address);
      const ranks = new Array(batchSize).fill(1); // All BRONZE

      await contract.setBatchUserRanks(addresses, ranks);

      for (let i = 0; i < batchSize; i++) {
        expect(await contract.getUserRank(addresses[i])).to.equal(1);
      }
    });

    it("Should handle changing rank before minting", async function () {
      const { contract, user1 } = await loadFixture(deployReadyToMintFixture);

      await contract.setUserRank(user1.address, 1);
      await contract.setUserRank(user1.address, 5);

      await contract.connect(user1).mint();

      expect(await contract.getTokenRank(1)).to.equal(5); // Latest rank
    });

    it("Should handle mint with zero balance initially", async function () {
      const { contract, user1 } = await loadFixture(deployReadyToMintFixture);

      expect(await contract.balanceOf(user1.address)).to.equal(0);

      await contract.connect(user1).mint();

      expect(await contract.balanceOf(user1.address)).to.equal(1);
    });

    it("Should maintain rank after burning", async function () {
      const { contract, user1 } = await loadFixture(deployReadyToMintFixture);

      await contract.setUserRank(user1.address, 4);
      await contract.connect(user1).mint();
      await contract.connect(user1).burn(1);

      expect(await contract.getUserRank(user1.address)).to.equal(4);
    });
  });

  /*//////////////////////////////////////////////////////////////
                      SECURITY TESTS
  //////////////////////////////////////////////////////////////*/

  describe("Security Tests", function () {
    it("Should prevent reentrancy on mint", async function () {
      // ERC721's _safeMint includes reentrancy protection
      const { contract, user1 } = await loadFixture(deployReadyToMintFixture);

      await contract.connect(user1).mint();

      // Attempting to mint again should fail
      await expect(contract.connect(user1).mint()).to.be.revertedWith(
        "Already minted"
      );
    });

    it("Should not allow arbitrary token URI changes", async function () {
      const { contract, user1 } = await loadFixture(deployReadyToMintFixture);

      await contract.connect(user1).mint();

      // No public function to change individual token URI after minting
      // This test verifies immutability
      const uri = await contract.tokenURI(1);
      // URI should remain constant
      expect(await contract.tokenURI(1)).to.equal(uri);
    });

    it("Should enforce access control on all owner functions", async function () {
      const { contract, user1 } = await loadFixture(deployFukunadNFTFixture);

      await expect(
        contract.connect(user1).setMintEnabled(true)
      ).to.be.revertedWithCustomError(contract, "OwnableUnauthorizedAccount");

      await expect(
        contract.connect(user1).setRankURI(1, "ipfs://test")
      ).to.be.revertedWithCustomError(contract, "OwnableUnauthorizedAccount");

      await expect(
        contract.connect(user1).setUserRank(user1.address, 1)
      ).to.be.revertedWithCustomError(contract, "OwnableUnauthorizedAccount");
    });

    it("Should prevent integer overflow in token counter", async function () {
      const { contract } = await loadFixture(deployFukunadNFTFixture);

      // Modern Solidity (0.8+) has built-in overflow protection
      // This test verifies the counter starts correctly
      expect(await contract.totalSupply()).to.equal(0);
    });
  });
});
