// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";

/**
 * @title NCMToken
 * @dev ERC20 Token with burning, pausing, and permit capabilities.
 * This token represents a Vietnamese digital currency with advanced features.
 */
contract NCMToken is ERC20, ERC20Burnable, ERC20Pausable, Ownable, ERC20Permit {
    uint256 private _cap;
    
    /**
     * @dev Constructor that gives the msg.sender all of existing tokens.
     * @param initialOwner The initial owner of the token
     * @param initialSupply The initial supply of tokens
     * @param tokenCap The maximum cap of tokens that can ever be minted
     */
    constructor(
        address initialOwner,
        uint256 initialSupply,
        uint256 tokenCap
    ) 
        ERC20("NCM Digital Token", "NCM") 
        Ownable(initialOwner)
        ERC20Permit("NCM Digital Token")
    {
        require(tokenCap > 0, "NCMToken: cap is 0");
        require(initialSupply <= tokenCap, "NCMToken: initial supply exceeds cap");
        
        _cap = tokenCap;
        _mint(initialOwner, initialSupply);
    }

    /**
     * @dev Returns the cap on the token's total supply.
     */
    function cap() public view returns (uint256) {
        return _cap;
    }

    /**
     * @dev Creates `amount` new tokens for `to`.
     * @param to The address to mint tokens to
     * @param amount The amount of tokens to mint
     */
    function mint(address to, uint256 amount) public onlyOwner {
        require(totalSupply() + amount <= cap(), "NCMToken: cap exceeded");
        _mint(to, amount);
    }

    /**
     * @dev Pauses all token transfers.
     * Can only be called by the contract owner.
     */
    function pause() public onlyOwner {
        _pause();
    }

    /**
     * @dev Unpauses all token transfers.
     * Can only be called by the contract owner.
     */
    function unpause() public onlyOwner {
        _unpause();
    }

    /**
     * @dev Hook that is called before any transfer of tokens.
     */
    function _update(address from, address to, uint256 value)
        internal
        override(ERC20, ERC20Pausable)
    {
        super._update(from, to, value);
    }
}
