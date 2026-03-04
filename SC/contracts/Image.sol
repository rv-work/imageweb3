// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract ImageStorage {
    string public imageCID;

    function setImage(string memory _cid) public {
        imageCID = _cid;
    }

    function getImage() public view returns (string memory) {
        return imageCID;
    }
}
