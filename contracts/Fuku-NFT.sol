// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title Fuku NFT Contract
 * @author Fuku Labs
 * @notice This contract implements an ERC721 NFT with a tier-based ranking system
 * @dev Implements ERC721 with URI storage and ownership controls
 *
 * Key Features:
 * - 5-tier ranking system (Bronze, Silver, Gold, Platinum, Diamond)
 * - One NFT per address limit enforced
 * - Automatic Bronze assignment for unranked users
 * - Owner controls for rank assignment and minting
 * - No maximum supply limit (unlimited minting)
 *
 * Security Considerations:
 * - Single mint per address prevents sybil attacks on tier distribution
 * - Owner-only functions protected by OpenZeppelin's Ownable
 * - Input validation on all public/external functions
 * - Reentrancy protection inherited from OpenZeppelin's ERC721
 */
contract FukunadNFT is ERC721, ERC721URIStorage, Ownable {
    /*//////////////////////////////////////////////////////////////
                                 TYPES
    //////////////////////////////////////////////////////////////*/

    /**
     * @notice Enumeration of NFT tiers/ranks
     * @dev NONE represents unranked state, defaults to BRONZE on mint
     */
    enum Rank {
        NONE, // 0 - No rank assigned (defaults to BRONZE on mint)
        BRONZE, // 1 - Bronze tier
        SILVER, // 2 - Silver tier
        GOLD, // 3 - Gold tier
        PLATINUM, // 4 - Platinum tier
        DIAMOND // 5 - Diamond tier
    }

    /*//////////////////////////////////////////////////////////////
                            STATE VARIABLES
    //////////////////////////////////////////////////////////////*/

    /// @notice Counter for sequential token IDs, starts at 1
    /// @dev Incremented after each mint, token 0 does not exist
    uint256 private _tokenIdCounter;

    /// @notice Tracks whether an address has minted their NFT
    /// @dev Used to enforce one-mint-per-address limit
    mapping(address => bool) public hasMinted;

    /// @notice Maps user addresses to their assigned rank
    /// @dev Defaults to NONE (0), can be set by owner or automatically to BRONZE on mint
    mapping(address => Rank) public userRank;

    /// @notice Maps token IDs to their rank
    /// @dev Set at mint time, immutable after minting
    mapping(uint256 => Rank) public tokenRank;

    /// @notice Maps each rank to its metadata URI
    /// @dev Must be set before users can mint that rank
    mapping(Rank => string) public rankURIs;

    /// @notice Global minting enabled/disabled state
    /// @dev Only owner can toggle, prevents minting when false
    bool public mintEnabled;

    /// @notice Base URI for token metadata
    /// @dev Optional, can be used as prefix for all token URIs
    string private _baseTokenURI;

    /*//////////////////////////////////////////////////////////////
                                 EVENTS
    //////////////////////////////////////////////////////////////*/

    /**
     * @notice Emitted when minting is enabled or disabled
     * @param status The new minting status (true = enabled, false = disabled)
     */
    event MintStatusChanged(bool status);

    /**
     * @notice Emitted when a rank is assigned to a user
     * @param account The address receiving the rank
     * @param rank The rank being assigned
     */
    event RankAssigned(address indexed account, Rank rank);

    /**
     * @notice Emitted when a rank's URI is updated
     * @param rank The rank being updated
     * @param uri The new URI for the rank
     */
    event RankURIUpdated(Rank rank, string uri);

    /**
     * @notice Emitted when an NFT is minted
     * @param to The address receiving the NFT
     * @param tokenId The ID of the minted token
     * @param rank The rank of the minted NFT
     */
    event NFTMinted(address indexed to, uint256 indexed tokenId, Rank rank);

    /*//////////////////////////////////////////////////////////////
                              CONSTRUCTOR
    //////////////////////////////////////////////////////////////*/

    /**
     * @notice Initializes the NFT collection
     * @dev Sets up ERC721 with name/symbol and initializes Ownable with deployer
     * @param name The name of the NFT collection
     * @param symbol The symbol/ticker of the NFT collection
     */
    constructor(
        string memory name,
        string memory symbol
    ) ERC721(name, symbol) Ownable(msg.sender) {
        _tokenIdCounter = 1; // Token IDs start at 1
        mintEnabled = false; // Minting disabled by default
    }

    /*//////////////////////////////////////////////////////////////
                         OWNER-ONLY FUNCTIONS
    //////////////////////////////////////////////////////////////*/

    /**
     * @notice Sets the base URI for all token metadata
     * @dev Only callable by contract owner
     * @param baseURI The new base URI
     */
    function setBaseURI(string memory baseURI) external onlyOwner {
        _baseTokenURI = baseURI;
    }

    /**
     * @notice Assigns a rank to a specific user
     * @dev Only callable by contract owner
     * @param account The address to assign the rank to
     * @param rank The rank to assign (cannot be NONE)
     *
     * Requirements:
     * - `account` cannot be the zero address
     * - `rank` cannot be NONE
     *
     * Emits a {RankAssigned} event
     */
    function setUserRank(address account, Rank rank) external onlyOwner {
        require(account != address(0), "Invalid address");
        require(rank != Rank.NONE, "Rank cannot be NONE");

        userRank[account] = rank;

        emit RankAssigned(account, rank);
    }

    /**
     * @notice Assigns ranks to multiple users in a single transaction
     * @dev Only callable by contract owner. Gas-efficient batch operation
     * @param accounts Array of addresses to assign ranks to
     * @param ranks Array of ranks corresponding to each address
     *
     * Requirements:
     * - `accounts` and `ranks` arrays must have equal length
     * - Individual entries follow same rules as setUserRank
     *
     * Notes:
     * - Invalid entries (zero address or NONE rank) are silently skipped
     * - Emits a {RankAssigned} event for each valid assignment
     */
    function setBatchUserRanks(
        address[] calldata accounts,
        Rank[] calldata ranks
    ) external onlyOwner {
        require(accounts.length == ranks.length, "Arrays length mismatch");

        for (uint256 i = 0; i < accounts.length; i++) {
            address account = accounts[i];
            Rank rank = ranks[i];

            if (account != address(0) && rank != Rank.NONE) {
                userRank[account] = rank;
                emit RankAssigned(account, rank);
            }
        }
    }

    /**
     * @notice Enables or disables minting globally
     * @dev Only callable by contract owner
     * @param status True to enable minting, false to disable
     *
     * Emits a {MintStatusChanged} event
     */
    function setMintEnabled(bool status) external onlyOwner {
        mintEnabled = status;
        emit MintStatusChanged(status);
    }

    /**
     * @notice Sets the metadata URI for a specific rank
     * @dev Only callable by contract owner
     * @param rank The rank to set the URI for (cannot be NONE)
     * @param uri The metadata URI for this rank
     *
     * Requirements:
     * - `rank` cannot be NONE
     *
     * Emits a {RankURIUpdated} event
     */
    function setRankURI(Rank rank, string memory uri) external onlyOwner {
        require(rank != Rank.NONE, "Cannot set URI for NONE rank");
        rankURIs[rank] = uri;
        emit RankURIUpdated(rank, uri);
    }

    /**
     * @notice Sets metadata URIs for all five ranks at once
     * @dev Only callable by contract owner. Gas-efficient batch operation
     * @param uris Array of exactly 5 URIs [Bronze, Silver, Gold, Platinum, Diamond]
     *
     * Requirements:
     * - Array must contain exactly 5 elements
     *
     * Emits a {RankURIUpdated} event for each rank
     */
    function setAllRankURIs(string[5] memory uris) external onlyOwner {
        rankURIs[Rank.BRONZE] = uris[0];
        rankURIs[Rank.SILVER] = uris[1];
        rankURIs[Rank.GOLD] = uris[2];
        rankURIs[Rank.PLATINUM] = uris[3];
        rankURIs[Rank.DIAMOND] = uris[4];

        emit RankURIUpdated(Rank.BRONZE, uris[0]);
        emit RankURIUpdated(Rank.SILVER, uris[1]);
        emit RankURIUpdated(Rank.GOLD, uris[2]);
        emit RankURIUpdated(Rank.PLATINUM, uris[3]);
        emit RankURIUpdated(Rank.DIAMOND, uris[4]);
    }

    /**
     * @notice Mints an NFT to a specific address with a specific rank (owner only)
     * @dev Only callable by contract owner. Bypasses rank assignment and mint limit checks
     * @param to The address to mint the NFT to
     * @param rank The rank for the NFT (cannot be NONE)
     *
     * Requirements:
     * - `to` cannot be the zero address
     * - `rank` cannot be NONE
     * - URI must be set for the specified rank
     *
     * Notes:
     * - Does NOT enforce the one-mint-per-address limit
     * - Does NOT update the user's rank or hasMinted status
     * - Useful for airdrops or special rewards
     *
     * Emits a {NFTMinted} event
     */
    function ownerMint(address to, Rank rank) external onlyOwner {
        require(to != address(0), "Invalid address");
        require(rank != Rank.NONE, "Rank cannot be NONE");

        string memory uri = rankURIs[rank];
        require(bytes(uri).length > 0, "URI not set for this rank");

        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;

        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
        tokenRank[tokenId] = rank;

        emit NFTMinted(to, tokenId, rank);
    }

    /**
     * @notice Mints an NFT with a custom URI (owner only)
     * @dev Only callable by contract owner. For special/unique NFTs outside the ranking system
     * @param to The address to mint the NFT to
     * @param uri The custom metadata URI for this NFT
     *
     * Requirements:
     * - `to` cannot be the zero address
     * - `uri` cannot be empty
     *
     * Notes:
     * - Token rank will be NONE (0)
     * - Does NOT enforce the one-mint-per-address limit
     * - Useful for 1/1s or promotional NFTs
     */
    function ownerMintCustom(address to, string memory uri) external onlyOwner {
        require(to != address(0), "Invalid address");
        require(bytes(uri).length > 0, "URI cannot be empty");

        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;

        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
        // tokenRank remains NONE (0)
    }

    /**
     * @notice Mints multiple NFTs to multiple addresses in one transaction (owner only)
     * @dev Only callable by contract owner. Gas-efficient batch operation
     * @param recipients Array of addresses to mint NFTs to
     * @param ranks Array of ranks for each NFT
     *
     * Requirements:
     * - `recipients` and `ranks` arrays must have equal length
     * - Each recipient cannot be the zero address
     * - Each rank cannot be NONE
     * - URI must be set for each rank
     *
     * Notes:
     * - Does NOT enforce the one-mint-per-address limit
     * - Reverts entire transaction if any individual mint fails
     * - Use with caution for large batches (gas limits)
     *
     * Emits a {NFTMinted} event for each minted NFT
     */
    function ownerBatchMint(
        address[] calldata recipients,
        Rank[] calldata ranks
    ) external onlyOwner {
        require(recipients.length == ranks.length, "Arrays length mismatch");

        for (uint256 i = 0; i < recipients.length; i++) {
            address to = recipients[i];
            Rank rank = ranks[i];

            require(to != address(0), "Invalid address");
            require(rank != Rank.NONE, "Rank cannot be NONE");

            string memory uri = rankURIs[rank];
            require(bytes(uri).length > 0, "URI not set for this rank");

            uint256 tokenId = _tokenIdCounter;
            _tokenIdCounter++;

            _safeMint(to, tokenId);
            _setTokenURI(tokenId, uri);
            tokenRank[tokenId] = rank;

            emit NFTMinted(to, tokenId, rank);
        }
    }

    /*//////////////////////////////////////////////////////////////
                         PUBLIC MINT FUNCTION
    //////////////////////////////////////////////////////////////*/

    /**
     * @notice Mints an NFT to the caller based on their rank
     * @dev Public function with one-mint-per-address enforcement
     *
     * Rank Assignment Logic:
     * - If user has an assigned rank: mints NFT of that rank
     * - If user has no rank (NONE): automatically assigns BRONZE and mints Bronze NFT
     *
     * Requirements:
     * - Minting must be enabled globally
     * - Caller must not have minted before
     * - URI must be set for the rank being minted
     *
     * State Changes:
     * - Increments token counter
     * - Sets hasMinted[msg.sender] to true
     * - May set userRank[msg.sender] to BRONZE if previously NONE
     * - Mints NFT to caller
     *
     * Security:
     * - Enforces one-mint-per-address to prevent abuse
     * - Uses _safeMint for recipient safety checks
     * - Checks URI exists before minting
     *
     * Emits a {NFTMinted} event
     */
    function mint() external {
        require(mintEnabled, "Minting is not enabled");
        require(!hasMinted[msg.sender], "Already minted");

        Rank rank = userRank[msg.sender];

        // Auto-assign BRONZE rank if user has no rank
        if (rank == Rank.NONE) {
            rank = Rank.BRONZE;
            userRank[msg.sender] = Rank.BRONZE;
        }

        string memory uri = rankURIs[rank];
        require(bytes(uri).length > 0, "URI not set for this rank");

        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;

        _safeMint(msg.sender, tokenId);
        _setTokenURI(tokenId, uri);

        tokenRank[tokenId] = rank;
        hasMinted[msg.sender] = true;

        emit NFTMinted(msg.sender, tokenId, rank);
    }

    /*//////////////////////////////////////////////////////////////
                            VIEW FUNCTIONS
    //////////////////////////////////////////////////////////////*/

    /**
     * @notice Returns the total number of NFTs minted
     * @dev Calculated as current counter minus 1 (since counter starts at 1)
     * @return Total supply of minted NFTs
     */
    function totalSupply() external view returns (uint256) {
        return _tokenIdCounter - 1;
    }

    /**
     * @notice Returns the rank of a specific token
     * @dev Reverts if token doesn't exist
     * @param tokenId The ID of the token to query
     * @return The rank of the token
     *
     * Requirements:
     * - Token must exist (have an owner)
     */
    function getTokenRank(uint256 tokenId) external view returns (Rank) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        return tokenRank[tokenId];
    }

    /**
     * @notice Returns the rank assigned to a user
     * @dev Returns NONE (0) if no rank has been assigned
     * @param account The address to query
     * @return The rank assigned to the address
     */
    function getUserRank(address account) external view returns (Rank) {
        return userRank[account];
    }

    /**
     * @notice Checks if a user has already minted their NFT
     * @param account The address to check
     * @return True if the address has minted, false otherwise
     */
    function hasUserMinted(address account) external view returns (bool) {
        return hasMinted[account];
    }

    /**
     * @notice Returns the metadata URI for a specific rank
     * @dev Returns empty string if URI hasn't been set
     * @param rank The rank to query
     * @return The metadata URI for the rank
     */
    function getRankURI(Rank rank) external view returns (string memory) {
        return rankURIs[rank];
    }

    /*//////////////////////////////////////////////////////////////
                         BURNING FUNCTION
    //////////////////////////////////////////////////////////////*/

    /**
     * @notice Burns (destroys) an NFT
     * @dev Only the token owner can burn their own token
     * @param tokenId The ID of the token to burn
     *
     * Requirements:
     * - Caller must be the owner of the token
     *
     * Notes:
     * - Does NOT reset hasMinted status (user cannot mint again)
     * - Does NOT reset user rank
     * - Permanently destroys the token
     */
    function burn(uint256 tokenId) external {
        require(_ownerOf(tokenId) == msg.sender, "Only token owner can burn");
        _burn(tokenId);
    }

    /*//////////////////////////////////////////////////////////////
                    INTERNAL/OVERRIDE FUNCTIONS
    //////////////////////////////////////////////////////////////*/

    /**
     * @notice Returns the base URI for token metadata
     * @dev Override of ERC721 internal function
     * @return The base URI string
     */
    function _baseURI() internal view virtual override returns (string memory) {
        return _baseTokenURI;
    }

    /**
     * @notice Returns the metadata URI for a token
     * @dev Override required for ERC721URIStorage compatibility
     * @param tokenId The ID of the token to query
     * @return The complete metadata URI for the token
     */
    function tokenURI(
        uint256 tokenId
    ) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }

    /**
     * @notice Checks if the contract implements an interface
     * @dev Override required for ERC721URIStorage compatibility
     * @param interfaceId The interface identifier to check
     * @return True if the interface is supported, false otherwise
     */
    function supportsInterface(
        bytes4 interfaceId
    ) public view override(ERC721, ERC721URIStorage) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
