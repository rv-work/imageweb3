const { ethers } = require("hardhat")

async function main() {
  const [owner] = await ethers.getSigners()
 
  const tx = await owner.sendTransaction({
    to: "0x2722dACE7d4F568e39C448e81537487fd0EFf7cd",
    value: ethers.parseEther("10.0") 
  })

  console.log("Transaction Hash:", tx.hash)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
