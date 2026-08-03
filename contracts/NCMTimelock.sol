// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/governance/TimelockController.sol";

/**
 * @title NCMTimelock
 * @dev A timelock controller for NCM Governance that adds a delay to governance actions.
 */
contract NCMTimelock is TimelockController {
    /**
     * @dev Constructor
     * @param minDelay The minimum delay before an operation can be executed
     * @param proposers The addresses that can propose operations
     * @param executors The addresses that can execute operations
     * @param admin The address of the admin
     */
    constructor(
        uint256 minDelay,
        address[] memory proposers,
        address[] memory executors,
        address admin
    ) TimelockController(minDelay, proposers, executors, admin) {}
}
