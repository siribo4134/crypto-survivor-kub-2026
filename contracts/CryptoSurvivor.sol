// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/// V1 is immutable. Scores are in simulated USD cents. No payable entry points.
contract CryptoSurvivor {
    uint8 public constant VERSION = 1;
    mapping(address => uint256) public bestScore;
    mapping(address => uint8) public achievements;
    struct Entry { address player; uint256 score; }
    Entry[5] private top;
    event RunVerified(address indexed player, uint8 indexed version, uint8 indexed scenario, uint256 score, uint256 best, uint8 badges);

    function leaderboard() external view returns (Entry[5] memory) { return top; }

    function replay(uint8 version, uint8 scenario, bytes calldata decisions) public pure returns (uint256) {
        require(version == VERSION && scenario < 3, "scenario");
        require(decisions.length == 10, "ten rounds");
        uint16[10] memory factors = [uint16(11400),9100,12200,6800,11600,9900,12800,5900,12400,9200];
        bytes10 order = scenario == 0 ? bytes10(hex"00010203040506070809")
            : scenario == 1 ? bytes10(hex"01040902070500030806") : bytes10(hex"05080106090302070400");
        uint256 cash = 100000;
        uint256 risk;
        for (uint256 i; i < 10; ++i) {
            uint8 a = uint8(decisions[i]);
            require(a < 4, "decision");
            if (a == 0) {
                uint256 buy = cash / 2;
                cash -= buy;
                risk += buy;
            } else if (a == 2) {
                uint256 sell = risk / 2;
                risk -= sell;
                cash += sell;
            } else if (a == 3) {
                cash += risk * 98 / 100;
                risk = 0;
                cash += cash / 100;
            }
            risk = risk * factors[uint8(order[i])] / 10000;
        }
        return cash + risk;
    }

    function submitRun(uint8 version, uint8 scenario, bytes calldata decisions) external {
        uint256 score = replay(version, scenario, decisions);
        uint256 best = bestScore[msg.sender];
        if (score > best) {
            best = score;
            bestScore[msg.sender] = best;
            updateBoard(msg.sender, score);
        }
        // Scenario stamps and return milestones persist across replays.
        uint8 badges = achievements[msg.sender] | uint8(1 << scenario);
        if (score >= 120000) badges |= 8;
        if (score >= 150000) badges |= 16;
        achievements[msg.sender] = badges;
        emit RunVerified(msg.sender, version, scenario, score, best, badges);
    }

    function updateBoard(address player, uint256 score) private {
        uint256 slot;
        while (slot < top.length && top[slot].player != player && top[slot].score >= score) ++slot;
        if (slot == top.length) return;
        uint256 end = slot;
        while (end + 1 < top.length && top[end].player != player && top[end].player != address(0)) ++end;
        while (end > slot) { top[end] = top[end - 1]; --end; }
        top[slot] = Entry(player, score);
    }
}
